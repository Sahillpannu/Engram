import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";
import { corsairInstance, getTenantIdFromPayload } from "@/lib/corsair";
import {
  getCachedEmails,
  syncEmailsFromCorsair,
  getLastSyncTime,
  setLastSyncTime,
} from "@/lib/email-cache";
import { enqueueJob } from "@/lib/job-queue";
import { decodeEmailBody } from "@/lib/email";
import {
  cacheGet,
  cacheSet,
  emailListKey,
  CACHE_TTL_LIST,
} from "@/lib/redis";

const ENABLE_GMAIL_DEBUG_LOGS = process.env.DEBUG_GMAIL_CACHE_LOGS === "1";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function mapGmailCategory(labelIds: string[]): string {
  if (labelIds.includes("CATEGORY_SOCIAL")) return "social";
  if (labelIds.includes("CATEGORY_PROMOTIONS")) return "promotions";
  if (labelIds.includes("CATEGORY_UPDATES")) return "updates";
  if (labelIds.includes("CATEGORY_FORUMS")) return "forums";
  if (labelIds.includes("SENT")) return "sent";
  if (labelIds.includes("SPAM")) return "spam";
  if (labelIds.includes("TRASH")) return "trash";
  return "unknown";
}

function parseHeader(headers: Array<{ name?: string; value?: string }> | undefined, key: string): string {
  if (!Array.isArray(headers)) return "";
  const hit = headers.find((h) => h?.name?.toLowerCase() === key.toLowerCase());
  return hit?.value || "";
}

async function fetchLiveSystemLabelEmails(
  tenantId: string,
  label: "SPAM" | "TRASH",
  limit: number
): Promise<
  Array<{
    id: string;
    subject: string;
    from: string;
    to: string;
    cc: string;
    snippet: string;
    body: string;
    textBody: string;
    htmlBody: string;
    attachments: Array<{
      filename: string;
      mimeType: string;
      attachmentId: string;
      size: number;
      contentId?: string;
      inline: boolean;
    }>;
    date: string;
    labelIds: string[];
    threadId: string;
    triagePriority: null;
  }>
> {
  const t = corsairInstance.tenant(tenantId);
  const listResult = await t.run("gmail.api.messages.list", {
    userId: "me",
    maxResults: Math.max(limit, 20),
    labelIds: [label],
  });
  const listData = listResult.success ? listResult.data : null;
  const listMessages = Array.isArray(listData)
    ? listData
    : listData && typeof listData === "object" && Array.isArray((listData as { messages?: unknown[] }).messages)
      ? (listData as { messages: unknown[] }).messages
      : [];
  const ids = listMessages
    .map((m) =>
      m && typeof m === "object" && "id" in m && typeof (m as { id?: unknown }).id === "string"
        ? (m as { id: string }).id
        : null
    )
    .filter((id): id is string => Boolean(id))
    .slice(0, limit);

  if (ids.length === 0) return [];

  const details = await Promise.all(
    ids.map(async (id) => {
      const detail = await t.run("gmail.api.messages.get", {
        userId: "me",
        id,
        format: "full",
      });
      return { id, detail };
    })
  );

  return details
    .map(({ id, detail }) => {
      if (!detail.success || !detail.data || typeof detail.data !== "object") return null;
      const data = detail.data as Record<string, unknown>;
      const headers = (data.payload as { headers?: Array<{ name?: string; value?: string }> } | undefined)?.headers;
      const labelIds = Array.isArray(data.labelIds)
        ? data.labelIds.filter((x): x is string => typeof x === "string")
        : [label];
      const decoded = decodeEmailBody(data as Parameters<typeof decodeEmailBody>[0]);
      return {
        id,
        subject: parseHeader(headers, "Subject") || "No Subject",
        from: parseHeader(headers, "From") || "Unknown Sender",
        to: parseHeader(headers, "To") || "",
        cc: parseHeader(headers, "Cc") || "",
        snippet: typeof data.snippet === "string" ? data.snippet : "",
        body: decoded.htmlBody || decoded.textBody || (typeof data.snippet === "string" ? data.snippet : ""),
        textBody: decoded.textBody || "",
        htmlBody: decoded.htmlBody || "",
        attachments: decoded.attachments,
        date: typeof data.internalDate === "string" ? new Date(Number(data.internalDate)).toISOString() : new Date().toISOString(),
        labelIds,
        threadId: typeof data.threadId === "string" ? data.threadId : id,
        triagePriority: null,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);
}

// How long (ms) between foreground pre-syncs for a given user+category.
// Stored in Postgres via getLastSyncTime/setLastSyncTime — survives cold starts.
const SYNC_COOLDOWN_MS = 60_000; // 1 minute

/** Local-first inbox: reads Postgres cache instantly; background sync via ?sync=1 or stale cache. */
export async function GET(req: NextRequest) {
  let payload;
  try {
    payload = await requirePremiumAccess(req);
  } catch (err: unknown) {
    return NextResponse.json({ error: getErrorMessage(err) || "Unauthorized" }, { status: 403 });
  }

  try {
    const tenantId = getTenantIdFromPayload(payload.name, payload.email);
    const { searchParams } = new URL(req.url);
    const requestedUserId = searchParams.get("userId");
    if (requestedUserId && requestedUserId !== tenantId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const query = searchParams.get("query") || "";
    const limit = parseInt(searchParams.get("limit") || "50", 10);
    const forceSync = searchParams.get("sync") === "1";
    const folder = (searchParams.get("folder") || "inbox").toLowerCase();
    const category = searchParams.get("category") || "all";

    if (folder === "spam" || folder === "trash") {
      const live = await fetchLiveSystemLabelEmails(
        tenantId,
        folder === "spam" ? "SPAM" : "TRASH",
        limit
      );
      return NextResponse.json({
        success: true,
        emails: live.map((e) => ({ ...e, category: mapGmailCategory(e.labelIds) })),
        count: live.length,
        source: "gmail_live",
      });
    }

    const folderMode = folder === "sent" ? "sent" : "inbox";

    // ── Redis cache check ─────────────────────────────────────────────────────
    const cacheCategory = folderMode === "inbox" ? category : "sent";
    const redisCacheKey = emailListKey(tenantId, cacheCategory, 1);
    const shouldUseRedis = !query && !forceSync;

    // Always log the key and all bypass conditions so misses are diagnosable.
    console.log(
      `[Cache DEBUG] key="${redisCacheKey}"`,
      JSON.stringify({ category, folder, query: query || null, limit, forceSync, shouldUseRedis })
    );

    if (shouldUseRedis) {
      let cachedJson: string | null = null;
      try {
        cachedJson = await cacheGet(redisCacheKey);
        console.log(
          `[Cache DEBUG] cacheGet result: ${
            cachedJson ? `HIT (${cachedJson.length} bytes)` : "MISS"
          }`
        );
      } catch (err) {
        console.log("[Cache ERROR] cacheGet threw:", err);
      }

      if (cachedJson) {
        try {
          const cachedEmails = JSON.parse(cachedJson);
          return NextResponse.json({
            success: true,
            emails: cachedEmails,
            count: cachedEmails.length,
            source: "redis_cache",
          });
        } catch {
          console.log("[Cache DEBUG] JSON.parse failed on cached value — falling through to DB");
        }
      }
    } else {
      console.log(
        `[Cache DEBUG] Bypassed — reason: ${
          forceSync ? "forceSync=true (sync=1 param)" : `query="${query}"`
        }`
      );
    }
    // ─────────────────────────────────────────────────────────────────────────

    let emails = await getCachedEmails(payload.id, {
      query,
      limit,
      ...(folderMode === "inbox" ? { category } : { folder: "sent" }),
    });

    if (ENABLE_GMAIL_DEBUG_LOGS) {
      // Optional cache diagnostics during email-debug sessions.
      console.log('[Gmail] Sample raw email from cache:', JSON.stringify(
        emails[0] ? { subject: emails[0].subject, from: emails[0].from, snippet: (emails[0].snippet || '').slice(0, 80) } : null
      ));
    }

    const cacheLooksIncomplete =
      emails.length > 0 &&
      emails.filter(
        (e) => e.from === "Unknown Sender" || e.subject === "No Subject"
      ).length >= Math.ceil(emails.length * 0.8);

    // Postgres-backed cooldown: survives cold starts across all serverless instances
    const now = Date.now();
    const syncStateKey = folderMode === "inbox" ? category : "sent";
    const lastSync = await getLastSyncTime(payload.id, syncStateKey);
    const cooldownExpired = !lastSync || (now - lastSync > SYNC_COOLDOWN_MS);

    // Sync if: cache is empty, forced, incomplete headers, OR cooldown has expired
    const shouldSync = emails.length === 0 || forceSync || cacheLooksIncomplete || cooldownExpired;

    if (shouldSync) {
      if (!forceSync && !cacheLooksIncomplete && cooldownExpired && emails.length > 0) {
        // Cache has data and headers look fine — queue a background refresh and return immediately.
        // setLastSyncTime is NOT called here; it will be set when the job completes (see job-queue.ts).
        enqueueJob(
          "sync_emails",
          { limit, category: syncStateKey },
          { userId: payload.id, tenantId }
        ).catch(console.error);
        const secondsAgo = lastSync ? Math.round((now - lastSync) / 1000) : null;
        console.log(`[Gmail] Background-only sync queued for ${payload.id}:${syncStateKey} (last Postgres sync ${secondsAgo}s ago)`);
      } else {
        // No cache, forced, or stale headers — must await sync now
        if (!forceSync && !cacheLooksIncomplete) {
          enqueueJob(
            "sync_emails",
            { limit, category: syncStateKey },
            { userId: payload.id, tenantId }
          ).catch(console.error);
        }

        try {
          await syncEmailsFromCorsair(payload.id, tenantId, limit, syncStateKey, {
            backfillMissingLabels: forceSync,
            syncLabelIds: folderMode === "sent" ? ["SENT"] : ["INBOX"],
            includeSpamTrash: false,
          });
          await setLastSyncTime(payload.id, syncStateKey, now);
          console.log(`[Gmail] Foreground sync complete for ${payload.id}:${syncStateKey}`);
          emails = await getCachedEmails(payload.id, {
            query,
            limit,
            ...(folderMode === "inbox" ? { category } : { folder: "sent" }),
          });
        } catch (syncErr) {
          if (emails.length === 0) {
            console.warn("[Gmail] Initial sync warning:", getErrorMessage(syncErr));
            return NextResponse.json(
              { error: "Gmail not connected", connectUrl: undefined, success: false },
              { status: 401 }
            );
          }
          console.warn("[Gmail] Sync warning (using cache):", getErrorMessage(syncErr));
        }
      }
    } else {
      const secondsAgo = Math.round((now - lastSync!) / 1000);
      console.log(`[Gmail] Skipping sync — Postgres shows last sync ${secondsAgo}s ago for ${payload.id}:${syncStateKey}`);
    }

    const formattedEmails = emails.map((e) => ({
      id: e.id,
      subject: e.subject,
      from: e.from,
      to: e.to,
      cc: e.cc,
      snippet: e.snippet,
      body: e.body,
      textBody: e.textBody,
      htmlBody: e.htmlBody,
      attachments: e.attachments,
      date: e.date,
      labelIds: e.labelIds,
      threadId: e.threadId,
      triagePriority: e.triagePriority,
      category: mapGmailCategory(e.labelIds),
    }));

    // ── Populate Redis cache for next request ─────────────────────────────────
    if (shouldUseRedis && formattedEmails.length > 0) {
      await cacheSet(redisCacheKey, JSON.stringify(formattedEmails), CACHE_TTL_LIST);
    }
    // ─────────────────────────────────────────────────────────────────────────

    return NextResponse.json({
      success: true,
      emails: formattedEmails,
      count: formattedEmails.length,
      source: "local_cache",
    });
  } catch (error) {
    console.error("[Gmail] Read failed:", error);
    return NextResponse.json({ error: "Failed to read emails" }, { status: 500 });
  }
}
