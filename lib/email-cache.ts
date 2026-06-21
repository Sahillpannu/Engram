import { and, desc, eq, ilike, isNull, or, lte, gt, sql } from "drizzle-orm";
import { db } from "./db";
import { cachedEmails, cachedCalendarEvents, emailSyncState } from "./schema";
import { corsairInstance } from "./corsair";
import type { TriagePriority } from "./webhook-schemas";
import {
  decodeHtmlEntities,
  extractEmailAddress,
  hydrateGmailMessage,
  normalizeGmailApiDetail,
  normalizeGmailDbItem,
  parseGmailHeaders,
  parseReceivedAt,
} from "./email-utils";
import { decodeEmailBody, resolveInlineCidImages, type ParsedAttachment } from "./email";
import { heuristicTriage } from "./triage";

const ENABLE_GMAIL_DEBUG_LOGS = process.env.DEBUG_GMAIL_CACHE_LOGS === "1";

export type CachedEmailRow = {
  id: string;
  corsairMessageId: string;
  threadId: string | null;
  subject: string | null;
  from: string;
  to: string;
  cc: string;
  snippet: string;
  body: string;
  textBody: string;
  htmlBody: string;
  attachments: ParsedAttachment[];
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
    subject: decodeHtmlEntities(row.subject || "No Subject"),
    from: row.fromAddress || "Unknown Sender",
    to: row.toAddress || "",
    cc: row.ccAddress || "",
    snippet: decodeHtmlEntities(row.snippet || ""),
    body: row.body || row.htmlBody || row.textBody || row.snippet || "",
    textBody: row.textBody || "",
    htmlBody: row.htmlBody || "",
    attachments: Array.isArray(row.attachments) ? (row.attachments as ParsedAttachment[]) : [],
    date: row.receivedAt.toISOString(),
    labelIds: (row.labelIds as string[]) || [],
    triagePriority: (row.triagePriority as TriagePriority) || null,
    archived: !!row.archivedAt,
    snoozedUntil: row.snoozedUntil?.toISOString() || null,
  };
}

export async function getCachedEmails(
  userId: string,
  opts: {
    query?: string;
    limit?: number;
    includeArchived?: boolean;
    category?: string;
    folder?: "inbox" | "sent" | "spam" | "trash";
  } = {}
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

  if (opts.folder === "sent") {
    conditions.push(sql`${cachedEmails.labelIds} @> '["SENT"]'::jsonb`);
  } else if (opts.folder === "spam") {
    conditions.push(sql`${cachedEmails.labelIds} @> '["SPAM"]'::jsonb`);
  } else if (opts.folder === "trash") {
    conditions.push(sql`${cachedEmails.labelIds} @> '["TRASH"]'::jsonb`);
  } else if (opts.category) {
    if (opts.category === "promotions") {
      conditions.push(
        sql`${cachedEmails.labelIds} @> '["CATEGORY_PROMOTIONS"]'::jsonb`
      );
    } else if (opts.category === "social") {
      conditions.push(
        sql`${cachedEmails.labelIds} @> '["CATEGORY_SOCIAL"]'::jsonb`
      );
    } else if (opts.category === "updates") {
      conditions.push(
        sql`${cachedEmails.labelIds} @> '["CATEGORY_UPDATES"]'::jsonb`
      );
    }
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
  limit = 50,
  category = "all",
  opts: {
    backfillMissingLabels?: boolean;
    syncLabelIds?: string[];
    includeSpamTrash?: boolean;
  } = {}
): Promise<number> {
  const t = corsairInstance.tenant(tenantId);
  let loggedMetadataSample = false;
  let synced = 0;

  const upsertEmail = async (
    msg: {
      id: string;
      threadId?: string;
      subject: string;
      from: string;
      to: string;
      cc: string;
      snippet: string;
      body: string;
      textBody: string;
      htmlBody: string;
      attachments: ParsedAttachment[];
      labelIds: string[];
      receivedAt: Date;
    },
    rawPayload: Record<string, unknown>
  ) => {
    const heuristic = heuristicTriage(msg.from, msg.subject, msg.snippet || msg.body);
    await db
      .insert(cachedEmails)
      .values({
        userId,
        corsairMessageId: msg.id,
        threadId: msg.threadId || msg.id,
        subject: msg.subject,
        fromAddress: msg.from,
        toAddress: msg.to,
        ccAddress: msg.cc,
        snippet: msg.snippet,
        body: msg.body,
        textBody: msg.textBody,
        htmlBody: msg.htmlBody,
        attachments: msg.attachments,
        labelIds: msg.labelIds,
        triagePriority: heuristic || "primary",
        receivedAt: msg.receivedAt,
        rawPayload,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [cachedEmails.userId, cachedEmails.corsairMessageId],
        set: {
          subject: msg.subject,
          fromAddress: msg.from,
          toAddress: msg.to,
          ccAddress: msg.cc,
          snippet: msg.snippet,
          body: msg.body,
          textBody: msg.textBody,
          htmlBody: msg.htmlBody,
          attachments: msg.attachments,
          labelIds: msg.labelIds,
          threadId: msg.threadId || msg.id,
          receivedAt: msg.receivedAt,
          rawPayload,
          updatedAt: new Date(),
        },
      });

    const { enqueueJob } = await import("./job-queue");
    if (!heuristic) {
      enqueueJob(
        "triage_email",
        {
          messageId: msg.id,
          from: msg.from,
          subject: msg.subject,
          snippet: msg.snippet || msg.body,
        },
        { userId, tenantId }
      ).catch(() => {});
    }
  };

  // Primary sync path: fetch latest IDs directly from Gmail API then hydrate each
  // message. This keeps manual refresh accurate even if gmail.db lagged behind.
  const listResult = await t.run("gmail.api.messages.list", {
    userId: "me",
    maxResults: Math.max(limit * 2, 50),
    labelIds: opts.syncLabelIds && opts.syncLabelIds.length ? opts.syncLabelIds : ["INBOX"],
  });

  const listData = listResult.success ? listResult.data : null;
  const listMessages = Array.isArray(listData)
    ? listData
    : listData && typeof listData === "object" && Array.isArray((listData as { messages?: unknown[] }).messages)
      ? (listData as { messages: unknown[] }).messages
      : [];

  const messageIds = Array.from(
    new Set(
      listMessages
        .map((m) => {
          if (m && typeof m === "object" && "id" in m) {
            const id = (m as { id?: unknown }).id;
            return typeof id === "string" ? id : null;
          }
          return null;
        })
        .filter((id): id is string => Boolean(id))
    )
  );

  if (messageIds.length > 0) {
    const BATCH_SIZE = 5;
    for (let i = 0; i < messageIds.length; i += BATCH_SIZE) {
      const batch = messageIds.slice(i, i + BATCH_SIZE);
      const details = await Promise.all(
        batch.map(async (id) => {
          const detailResult = await t.run("gmail.api.messages.get", {
            userId: "me",
            id,
            format: "full",
          });
          return { id, detailResult };
        })
      );

      for (const { id, detailResult } of details) {
        if (!detailResult.success || !detailResult.data || typeof detailResult.data !== "object") {
          continue;
        }
        const raw = detailResult.data as Record<string, unknown>;
        if (!loggedMetadataSample && ENABLE_GMAIL_DEBUG_LOGS) {
          console.log(
            "[Gmail] metadata sample keys/labels:",
            JSON.stringify({
              id,
              keys: Object.keys(raw),
              labelIds: Array.isArray(raw.labelIds) ? raw.labelIds : [],
            })
          );
          loggedMetadataSample = true;
        }
        const decoded = decodeEmailBody(raw as Parameters<typeof decodeEmailBody>[0]);
        const normalized = normalizeGmailApiDetail(
          { ...(raw as Record<string, unknown>), id } as Parameters<typeof normalizeGmailApiDetail>[0]
        );
        const msg = {
          ...normalized,
          body: decoded.htmlBody || decoded.textBody || normalized.snippet,
          textBody: decoded.textBody,
          htmlBody: decoded.htmlBody,
          attachments: decoded.attachments,
        };
        if (!opts.includeSpamTrash && (msg.labelIds.includes("SPAM") || msg.labelIds.includes("TRASH"))) continue;
        await upsertEmail(msg, raw);
        synced++;
      }
    }
  }

  if (synced > 0) {
    if (opts.backfillMissingLabels) {
      synced += await backfillMissingCategoryLabels(userId, tenantId, 200);
    }
    return synced;
  }

  // Fallback path: if Gmail API list/get produced no rows, read from Corsair DB.
  const result = await t.run("gmail.db.messages.search", {
    data: { internalDate: { gt: "0" } },
    limit: Math.max(limit, 100),
    offset: 0,
    orderBy: { createdAt: "desc" },
  });

  if (!result.success) return 0;
  const rawEmails = Array.isArray(result.data) ? result.data : [];
  const parsed = rawEmails
    .map((item) => ({ item, msg: normalizeGmailDbItem(item) }))
    .filter(
      (entry): entry is { item: (typeof rawEmails)[number]; msg: NonNullable<ReturnType<typeof normalizeGmailDbItem>> } =>
        entry.msg !== null
    );
  const BATCH_SIZE = 5;
  const hydrated: { item: (typeof rawEmails)[number]; msg: NonNullable<ReturnType<typeof normalizeGmailDbItem>> }[] = [];
  for (let i = 0; i < parsed.length; i += BATCH_SIZE) {
    const batch = parsed.slice(i, i + BATCH_SIZE);
    const batchResults = await Promise.all(
      batch.map(async ({ item, msg }) => ({
        item,
        msg: await hydrateGmailMessage(t, msg),
      }))
    );
    hydrated.push(...batchResults);
  }

  for (const { item, msg } of hydrated) {
    if (!opts.includeSpamTrash && (msg.labelIds.includes("SPAM") || msg.labelIds.includes("TRASH"))) continue;
    await upsertEmail(msg, item as unknown as Record<string, unknown>);
    synced++;
  }

  if (opts.backfillMissingLabels) {
    synced += await backfillMissingCategoryLabels(userId, tenantId, 200);
  }

  return synced;
}

async function backfillMissingCategoryLabels(
  userId: string,
  tenantId: string,
  limit = 200
): Promise<number> {
  const t = corsairInstance.tenant(tenantId);
  const rowsNeedingBackfill = await db
    .select({
      messageId: cachedEmails.corsairMessageId,
    })
    .from(cachedEmails)
    .where(
      and(
        eq(cachedEmails.userId, userId),
        or(
          sql`coalesce(jsonb_array_length(${cachedEmails.labelIds}), 0) = 0`,
          and(
            sql`not (${cachedEmails.labelIds} @> '["CATEGORY_PERSONAL"]'::jsonb)`,
            sql`not (${cachedEmails.labelIds} @> '["CATEGORY_SOCIAL"]'::jsonb)`,
            sql`not (${cachedEmails.labelIds} @> '["CATEGORY_PROMOTIONS"]'::jsonb)`,
            sql`not (${cachedEmails.labelIds} @> '["CATEGORY_UPDATES"]'::jsonb)`,
            sql`not (${cachedEmails.labelIds} @> '["CATEGORY_FORUMS"]'::jsonb)`
          )
        )
      )
    )
    .orderBy(desc(cachedEmails.receivedAt))
    .limit(limit);

  if (rowsNeedingBackfill.length === 0) {
    return 0;
  }

  let updated = 0;
  const BATCH_SIZE = 5;
  for (let i = 0; i < rowsNeedingBackfill.length; i += BATCH_SIZE) {
    const batch = rowsNeedingBackfill.slice(i, i + BATCH_SIZE);
    const details = await Promise.all(
      batch.map(async ({ messageId }) => {
        const result = await t.run("gmail.api.messages.get", {
          userId: "me",
          id: messageId,
          format: "metadata",
        });
        return { messageId, result };
      })
    );

    for (const { messageId, result } of details) {
      if (!result.success || !result.data || typeof result.data !== "object") continue;
      const raw = result.data as Record<string, unknown>;
      const labelIds = Array.isArray(raw.labelIds)
        ? raw.labelIds.filter((x): x is string => typeof x === "string")
        : [];
      if (labelIds.length === 0) continue;
      await db
        .update(cachedEmails)
        .set({
          labelIds,
          rawPayload: raw,
          updatedAt: new Date(),
        })
        .where(and(eq(cachedEmails.userId, userId), eq(cachedEmails.corsairMessageId, messageId)));
      updated++;
    }
  }

  console.log(`[Gmail] Label backfill updated ${updated} rows for ${userId}`);
  return updated;
}

const DEFAULT_CALENDAR_SYNC_WINDOW_DAYS = 90;
const DEFAULT_CALENDAR_SYNC_MAX_RESULTS = 100;

export async function syncCalendarFromCorsair(
  userId: string,
  tenantId: string,
  opts: {
    calendarId?: string;
    windowDays?: number;
    maxResults?: number;
  } = {}
): Promise<number> {
  const t = corsairInstance.tenant(tenantId);
  const calendarId = opts.calendarId || "primary";
  const windowDays =
    typeof opts.windowDays === "number" && opts.windowDays > 0
      ? opts.windowDays
      : DEFAULT_CALENDAR_SYNC_WINDOW_DAYS;
  const maxResults =
    typeof opts.maxResults === "number" && opts.maxResults > 0
      ? opts.maxResults
      : DEFAULT_CALENDAR_SYNC_MAX_RESULTS;
  const now = new Date();
  const timeMax = new Date(now.getTime() + windowDays * 24 * 60 * 60 * 1000);

  const result = await t.run("googlecalendar.api.events.getMany", {
    calendarId,
    timeMin: now.toISOString(),
    timeMax: timeMax.toISOString(),
    maxResults,
    singleEvents: true,
    orderBy: "startTime",
  });

  const rawData = result.success ? result.data : null;
  const rawItems = Array.isArray(rawData)
    ? rawData
    : rawData && typeof rawData === "object" && Array.isArray((rawData as { items?: unknown[] }).items)
      ? (rawData as { items: unknown[] }).items
      : [];

  const syncStateKey = `calendar:${calendarId}`;
  if (!result.success) {
    // Record failed attempts to avoid hammering the API every request.
    await setLastSyncTime(userId, syncStateKey, Date.now());
    return 0;
  }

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

  const events: CalEvent[] = rawItems as CalEvent[];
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

  // Record successful sync (including 0 events) to enforce cooldowns.
  await setLastSyncTime(userId, syncStateKey, Date.now());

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

export async function getOrHydrateFullEmail(
  userId: string,
  tenantId: string,
  messageId: string
): Promise<CachedEmailRow | null> {
  // 1. Check if we already have it in the database
  const [cached] = await db
    .select()
    .from(cachedEmails)
    .where(and(eq(cachedEmails.userId, userId), eq(cachedEmails.corsairMessageId, messageId)))
    .limit(1);

  // 2. Determine if it is fully hydrated. A fully hydrated cache will have rawPayload
  // with the gmail 'payload' structure (fetched via format: "full" or "raw").
  const isFullyHydrated =
    cached &&
    cached.rawPayload &&
    typeof cached.rawPayload === "object" &&
    "payload" in (cached.rawPayload as object);

  if (isFullyHydrated) {
    return rowToEmail(cached);
  }

  // 3. Fetch format: "full" from Corsair
  const t = corsairInstance.tenant(tenantId);
  const result = await t.run("gmail.api.messages.get", {
    userId: "me",
    id: messageId,
    format: "full",
  });

  if (!result.success || !result.data) {
    if (cached) return rowToEmail(cached);
    return null;
  }

  const detail = result.data as Parameters<typeof decodeEmailBody>[0] & {
    payload?: { headers?: Array<{ name?: string; value?: string }> };
    labelIds?: string[];
    subject?: string;
    from?: string;
    to?: string;
    cc?: string;
    snippet?: string;
    threadId?: string;
  };
  const decoded = decodeEmailBody(detail);
  const headers = parseGmailHeaders(detail.payload?.headers);
  const labels = Array.isArray(detail.labelIds) ? detail.labelIds : [];
  const inlineResolvedHtml = await resolveInlineCidImages(
    decoded.htmlBody,
    decoded.attachments,
    async (attachmentId: string) => {
      const attachmentResult = await t.run("gmail.api.messages.attachments.get", {
        userId: "me",
        messageId,
        id: attachmentId,
      });
      if (!attachmentResult.success || !attachmentResult.data || typeof attachmentResult.data !== "object") {
        return null;
      }
      return attachmentResult.data as { data?: string };
    }
  );

  const parsedMsg = {
    id: messageId,
    subject: detail.subject || headers.subject || "No Subject",
    from: detail.from || headers.from || "Unknown Sender",
    to: detail.to || headers.to || "",
    cc: detail.cc || headers.cc || "",
    snippet: detail.snippet || "",
    body: inlineResolvedHtml || decoded.textBody || detail.snippet || "",
    textBody: decoded.textBody || "",
    htmlBody: inlineResolvedHtml || "",
    attachments: decoded.attachments,
    labelIds: labels,
    threadId: detail.threadId || messageId,
    receivedAt: parseReceivedAt(detail, headers),
  };

  // 4. Update or insert cache record
  const [updatedRow] = await db
    .insert(cachedEmails)
    .values({
      userId,
      corsairMessageId: parsedMsg.id,
      threadId: parsedMsg.threadId,
      subject: parsedMsg.subject,
      fromAddress: parsedMsg.from,
      toAddress: parsedMsg.to,
      ccAddress: parsedMsg.cc,
      snippet: parsedMsg.snippet,
      body: parsedMsg.body,
      textBody: parsedMsg.textBody,
      htmlBody: parsedMsg.htmlBody,
      attachments: parsedMsg.attachments,
      labelIds: parsedMsg.labelIds,
      receivedAt: parsedMsg.receivedAt,
      rawPayload: detail,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [cachedEmails.userId, cachedEmails.corsairMessageId],
      set: {
        subject: parsedMsg.subject,
        fromAddress: parsedMsg.from,
        toAddress: parsedMsg.to,
        ccAddress: parsedMsg.cc,
        snippet: parsedMsg.snippet,
        body: parsedMsg.body,
        textBody: parsedMsg.textBody,
        htmlBody: parsedMsg.htmlBody,
        attachments: parsedMsg.attachments,
        rawPayload: detail,
        updatedAt: new Date(),
      },
    })
    .returning();

  if (updatedRow) return rowToEmail(updatedRow);
  if (cached) {
    return rowToEmail({
      ...cached,
      body: parsedMsg.body,
      textBody: parsedMsg.textBody,
      htmlBody: parsedMsg.htmlBody,
      attachments: parsedMsg.attachments,
      rawPayload: detail,
    });
  }
  return null;
}

/**
 * Returns the epoch-ms timestamp of the last successful sync for a given
 * userId + category pair, or null if no sync has been recorded yet.
 * Survives Vercel cold starts because the value lives in Postgres.
 */
export async function getLastSyncTime(
  userId: string,
  category: string
): Promise<number | null> {
  const result = await db
    .select({ lastSyncedAt: emailSyncState.lastSyncedAt })
    .from(emailSyncState)
    .where(
      and(
        eq(emailSyncState.userId, userId),
        eq(emailSyncState.category, category)
      )
    )
    .limit(1);
  return result[0]?.lastSyncedAt ? new Date(result[0].lastSyncedAt).getTime() : null;
}

/**
 * Upserts the last successful sync timestamp for a given userId + category.
 * Called after every foreground or background sync completes successfully.
 */
export async function setLastSyncTime(
  userId: string,
  category: string,
  timestamp: number
): Promise<void> {
  await db
    .insert(emailSyncState)
    .values({
      userId,
      category,
      lastSyncedAt: new Date(timestamp),
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [emailSyncState.userId, emailSyncState.category],
      set: {
        lastSyncedAt: new Date(timestamp),
        updatedAt: new Date(),
      },
    });
}

export { extractEmailAddress };
