import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";
import { getTenantIdFromPayload } from "@/lib/corsair";
import {
  getCachedEmails,
  syncEmailsFromCorsair,
  getLastSyncTime,
  setLastSyncTime,
} from "@/lib/email-cache";
import { enqueueJob } from "@/lib/job-queue";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function mapGmailCategory(labelIds: string[]): string {
  if (labelIds.includes("CATEGORY_PERSONAL")) return "primary";
  if (labelIds.includes("CATEGORY_SOCIAL")) return "social";
  if (labelIds.includes("CATEGORY_PROMOTIONS")) return "promotions";
  if (labelIds.includes("CATEGORY_UPDATES")) return "updates";
  if (labelIds.includes("CATEGORY_FORUMS")) return "forums";
  return "unknown";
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
    const category = searchParams.get("category") || "primary";

    let emails = await getCachedEmails(payload.id, { query, limit, category });

    // Diagnostic: helps verify whether Postgres cache already has full headers
    console.log('[Gmail] Sample raw email from cache:', JSON.stringify(
      emails[0] ? { subject: emails[0].subject, from: emails[0].from, snippet: (emails[0].snippet || '').slice(0, 80) } : null
    ));

    const cacheLooksIncomplete =
      emails.length > 0 &&
      emails.filter(
        (e) => e.from === "Unknown Sender" || e.subject === "(No Subject)"
      ).length >= Math.ceil(emails.length * 0.8);

    // Postgres-backed cooldown: survives cold starts across all serverless instances
    const now = Date.now();
    const lastSync = await getLastSyncTime(payload.id, category);
    const cooldownExpired = !lastSync || (now - lastSync > SYNC_COOLDOWN_MS);

    // Sync if: cache is empty, forced, incomplete headers, OR cooldown has expired
    const shouldSync = emails.length === 0 || forceSync || cacheLooksIncomplete || cooldownExpired;

    if (shouldSync) {
      if (!forceSync && !cacheLooksIncomplete && cooldownExpired && emails.length > 0) {
        // Cache has data and headers look fine — queue a background refresh and return immediately.
        // setLastSyncTime is NOT called here; it will be set when the job completes (see job-queue.ts).
        enqueueJob(
          "sync_emails",
          { limit, category },
          { userId: payload.id, tenantId }
        ).catch(console.error);
        const secondsAgo = lastSync ? Math.round((now - lastSync) / 1000) : null;
        console.log(`[Gmail] Background-only sync queued for ${payload.id}:${category} (last Postgres sync ${secondsAgo}s ago)`);
      } else {
        // No cache, forced, or stale headers — must await sync now
        if (!forceSync && !cacheLooksIncomplete) {
          enqueueJob(
            "sync_emails",
            { limit, category },
            { userId: payload.id, tenantId }
          ).catch(console.error);
        }

        try {
          await syncEmailsFromCorsair(payload.id, tenantId, limit, category, {
            backfillMissingLabels: forceSync,
          });
          await setLastSyncTime(payload.id, category, now);
          console.log(`[Gmail] Foreground sync complete for ${payload.id}:${category}`);
          emails = await getCachedEmails(payload.id, { query, limit, category });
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
      console.log(`[Gmail] Skipping sync — Postgres shows last sync ${secondsAgo}s ago for ${payload.id}:${category}`);
    }

    const formattedEmails = emails.map((e) => ({
      id: e.id,
      subject: e.subject,
      from: e.from,
      to: e.to,
      snippet: e.snippet,
      body: e.body,
      date: e.date,
      labelIds: e.labelIds,
      threadId: e.threadId,
      triagePriority: e.triagePriority,
      category: mapGmailCategory(e.labelIds),
    }));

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
