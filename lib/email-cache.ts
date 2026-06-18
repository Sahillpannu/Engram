import { and, desc, eq, ilike, isNull, or, lte, gt } from "drizzle-orm";
import { db } from "./db";
import { cachedEmails, cachedCalendarEvents } from "./schema";
import { corsairInstance } from "./corsair";
import type { TriagePriority } from "./webhook-schemas";
import { decodeHtmlEntities, extractEmailAddress } from "./email-utils";
import { heuristicTriage } from "./triage";

export type CachedEmailRow = {
  id: string;
  corsairMessageId: string;
  threadId: string | null;
  subject: string | null;
  from: string;
  to: string;
  snippet: string;
  body: string;
  date: string;
  labelIds: string[];
  triagePriority: TriagePriority | null;
  archived: boolean;
  snoozedUntil: string | null;
};

export function rowToEmail(row: typeof cachedEmails.$inferSelect): CachedEmailRow {
  return {
    id: row.corsairMessageId,
    corsairMessageId: row.corsairMessageId,
    threadId: row.threadId,
    subject: decodeHtmlEntities(row.subject || "(No Subject)"),
    from: row.fromAddress || "Unknown Sender",
    to: row.toAddress || "",
    snippet: decodeHtmlEntities(row.snippet || ""),
    body: decodeHtmlEntities(row.body || row.snippet || ""),
    date: row.receivedAt.toISOString(),
    labelIds: (row.labelIds as string[]) || [],
    triagePriority: (row.triagePriority as TriagePriority) || null,
    archived: !!row.archivedAt,
    snoozedUntil: row.snoozedUntil?.toISOString() || null,
  };
}

export async function getCachedEmails(
  userId: string,
  opts: { query?: string; limit?: number; includeArchived?: boolean } = {}
): Promise<CachedEmailRow[]> {
  const limit = opts.limit ?? 50;
  const now = new Date();

  const conditions = [
    eq(cachedEmails.userId, userId),
    isNull(cachedEmails.archivedAt),
    or(isNull(cachedEmails.snoozedUntil), lte(cachedEmails.snoozedUntil, now)),
  ];

  if (opts.query) {
    conditions.push(
      or(
        ilike(cachedEmails.subject, `%${opts.query}%`),
        ilike(cachedEmails.snippet, `%${opts.query}%`),
        ilike(cachedEmails.fromAddress, `%${opts.query}%`)
      )!
    );
  }

  const rows = await db
    .select()
    .from(cachedEmails)
    .where(and(...conditions))
    .orderBy(desc(cachedEmails.receivedAt))
    .limit(limit);

  return rows.map(rowToEmail);
}

export async function getCachedEmailById(
  userId: string,
  messageId: string
): Promise<CachedEmailRow | null> {
  const [row] = await db
    .select()
    .from(cachedEmails)
    .where(and(eq(cachedEmails.userId, userId), eq(cachedEmails.corsairMessageId, messageId)))
    .limit(1);
  return row ? rowToEmail(row) : null;
}

export async function syncEmailsFromCorsair(
  userId: string,
  tenantId: string,
  limit = 50
): Promise<number> {
  const t = corsairInstance.tenant(tenantId);

  try {
    await t.run("gmail.api.messages.list", {
      userId: "me",
      maxResults: limit,
      labelIds: ["INBOX"],
      q: "category:primary",
    });
  } catch {
    /* continue to DB read */
  }

  const result = await t.run("gmail.db.messages.search", {
    data: {},
    limit: Math.max(limit, 100),
    offset: 0,
  });

  if (!result.success) return 0;

  type GmailDbItem = {
    id?: string;
    entity_id?: string;
    created_at?: string;
    labelIds?: string[];
    data?: {
      id?: string;
      subject?: string;
      from?: string;
      to?: string;
      date?: string;
      createdAt?: string;
      snippet?: string;
      body?: string;
      labelIds?: string[];
      threadId?: string;
    };
  };

  const rawEmails: GmailDbItem[] = Array.isArray(result.data) ? result.data : [];
  let synced = 0;

  for (const item of rawEmails) {
    const d = item.data || {};
    const messageId = d.id || item.entity_id;
    if (!messageId) continue;

    const labels = d.labelIds || item.labelIds || [];
    if (labels.includes("SPAM") || labels.includes("TRASH")) continue;

    const rawDate = d.date || d.createdAt || item.created_at || new Date().toISOString();
    let receivedAt = new Date();
    try {
      const parsed = new Date(rawDate);
      if (!isNaN(parsed.getTime())) receivedAt = parsed;
    } catch {
      /* keep now */
    }

    const heuristic = heuristicTriage(
      d.from || "Unknown Sender",
      d.subject || "(No Subject)",
      d.snippet || d.body || ""
    );

    await db
      .insert(cachedEmails)
      .values({
        userId,
        corsairMessageId: messageId,
        threadId: d.threadId || messageId,
        subject: d.subject || "(No Subject)",
        fromAddress: d.from || "Unknown Sender",
        toAddress: d.to || "",
        snippet: d.snippet || d.body || "",
        body: d.body || d.snippet || "",
        labelIds: labels,
        triagePriority: heuristic || "primary",
        receivedAt,
        rawPayload: item as unknown as Record<string, unknown>,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [cachedEmails.userId, cachedEmails.corsairMessageId],
        set: {
          subject: d.subject || "(No Subject)",
          fromAddress: d.from || "Unknown Sender",
          snippet: d.snippet || d.body || "",
          body: d.body || d.snippet || "",
          labelIds: labels,
          threadId: d.threadId || messageId,
          receivedAt,
          rawPayload: item as unknown as Record<string, unknown>,
          updatedAt: new Date(),
        },
      });

    synced++;

    const { enqueueJob } = await import("./job-queue");
    if (!heuristic) {
      enqueueJob(
        "triage_email",
        {
          messageId,
          from: d.from || "Unknown Sender",
          subject: d.subject || "(No Subject)",
          snippet: d.snippet || d.body || "",
        },
        { userId, tenantId }
      ).catch(() => {});
    }
  }

  return synced;
}

export async function syncCalendarFromCorsair(
  userId: string,
  tenantId: string
): Promise<number> {
  const t = corsairInstance.tenant(tenantId);
  const result = await t.run("googlecalendar.api.events.getMany", {
    maxResults: 50,
    singleEvents: true,
  });

  if (!result.success) return 0;

  type CalEvent = {
    id?: string;
    summary?: string;
    title?: string;
    description?: string;
    start?: { dateTime?: string; date?: string };
    end?: { dateTime?: string; date?: string };
    attendees?: Array<{ email: string; responseStatus?: string }>;
    location?: string;
  };

  const events: CalEvent[] = Array.isArray(result.data) ? result.data : [];
  let synced = 0;

  for (const ev of events) {
    if (!ev.id) continue;
    const startTime = ev.start?.dateTime || ev.start?.date;
    const endTime = ev.end?.dateTime || ev.end?.date;

    await db
      .insert(cachedCalendarEvents)
      .values({
        userId,
        corsairEventId: ev.id,
        summary: ev.summary || ev.title || "(No title)",
        description: ev.description || "",
        startTime: startTime ? new Date(startTime) : null,
        endTime: endTime ? new Date(endTime) : null,
        attendees: ev.attendees || [],
        location: ev.location || "",
        rawPayload: ev as unknown as Record<string, unknown>,
        syncedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [cachedCalendarEvents.userId, cachedCalendarEvents.corsairEventId],
        set: {
          summary: ev.summary || ev.title || "(No title)",
          description: ev.description || "",
          startTime: startTime ? new Date(startTime) : null,
          endTime: endTime ? new Date(endTime) : null,
          attendees: ev.attendees || [],
          location: ev.location || "",
          rawPayload: ev as unknown as Record<string, unknown>,
          syncedAt: new Date(),
        },
      });
    synced++;
  }

  return synced;
}

export async function archiveCachedEmail(userId: string, messageId: string): Promise<boolean> {
  const result = await db
    .update(cachedEmails)
    .set({ archivedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(cachedEmails.userId, userId), eq(cachedEmails.corsairMessageId, messageId)));
  return (result as unknown as { rowCount?: number }).rowCount !== 0;
}

export async function snoozeCachedEmail(
  userId: string,
  messageId: string,
  until: Date
): Promise<boolean> {
  await db
    .update(cachedEmails)
    .set({ snoozedUntil: until, updatedAt: new Date() })
    .where(and(eq(cachedEmails.userId, userId), eq(cachedEmails.corsairMessageId, messageId)));
  return true;
}

export async function updateEmailTriage(
  userId: string,
  messageId: string,
  priority: TriagePriority
): Promise<void> {
  await db
    .update(cachedEmails)
    .set({ triagePriority: priority, updatedAt: new Date() })
    .where(and(eq(cachedEmails.userId, userId), eq(cachedEmails.corsairMessageId, messageId)));
}

export async function searchCachedData(
  userId: string,
  query: string,
  limit = 20
): Promise<{
  emails: CachedEmailRow[];
  events: Array<{
    id: string;
    summary: string;
    start?: string;
    attendees: Array<{ email: string }>;
  }>;
}> {
  const [emailRows, eventRows] = await Promise.all([
    db
      .select()
      .from(cachedEmails)
      .where(
        and(
          eq(cachedEmails.userId, userId),
          isNull(cachedEmails.archivedAt),
          or(
            ilike(cachedEmails.subject, `%${query}%`),
            ilike(cachedEmails.snippet, `%${query}%`),
            ilike(cachedEmails.fromAddress, `%${query}%`)
          )
        )
      )
      .orderBy(desc(cachedEmails.receivedAt))
      .limit(limit),
    db
      .select()
      .from(cachedCalendarEvents)
      .where(
        and(
          eq(cachedCalendarEvents.userId, userId),
          or(
            ilike(cachedCalendarEvents.summary, `%${query}%`),
            ilike(cachedCalendarEvents.description, `%${query}%`)
          )
        )
      )
      .orderBy(desc(cachedCalendarEvents.startTime))
      .limit(limit),
  ]);

  return {
    emails: emailRows.map(rowToEmail),
    events: eventRows.map((r) => ({
      id: r.corsairEventId,
      summary: r.summary || "",
      start: r.startTime?.toISOString(),
      attendees: (r.attendees as Array<{ email: string }>) || [],
    })),
  };
}

export async function getCalendarEventsForContact(
  userId: string,
  contactEmail: string,
  limit = 5
): Promise<
  Array<{
    id: string;
    summary: string;
    start?: string;
    end?: string;
    location?: string;
  }>
> {
  const email = extractEmailAddress(contactEmail);
  const rows = await db
    .select()
    .from(cachedCalendarEvents)
    .where(
      and(
        eq(cachedCalendarEvents.userId, userId),
        gt(cachedCalendarEvents.startTime, new Date())
      )
    )
    .orderBy(cachedCalendarEvents.startTime)
    .limit(50);

  return rows
    .filter((r) => {
      const attendees = (r.attendees as Array<{ email: string }>) || [];
      return attendees.some((a) => a.email.toLowerCase().includes(email));
    })
    .slice(0, limit)
    .map((r) => ({
      id: r.corsairEventId,
      summary: r.summary || "",
      start: r.startTime?.toISOString(),
      end: r.endTime?.toISOString(),
      location: r.location || undefined,
    }));
}

export { extractEmailAddress };
