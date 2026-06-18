import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";
import { getTenantIdFromPayload } from "@/lib/corsair";
import {
  getCachedEmails,
  syncEmailsFromCorsair,
} from "@/lib/email-cache";
import { enqueueJob } from "@/lib/job-queue";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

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

    let emails = await getCachedEmails(payload.id, { query, limit });

    const cacheLooksIncomplete =
      emails.length > 0 &&
      emails.filter(
        (e) => e.from === "Unknown Sender" || e.subject === "(No Subject)"
      ).length >= Math.ceil(emails.length * 0.8);

    // Background sync if cache empty, forced, or stored without Gmail headers
    if (emails.length === 0 || forceSync || cacheLooksIncomplete) {
      if (!forceSync && !cacheLooksIncomplete) {
        enqueueJob(
          "sync_emails",
          { limit },
          { userId: payload.id, tenantId }
        ).catch(console.error);
      }

      try {
        await syncEmailsFromCorsair(payload.id, tenantId, limit);
        emails = await getCachedEmails(payload.id, { query, limit });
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
      category:
        e.triagePriority ||
        (e.labelIds.includes("CATEGORY_PROMOTIONS")
          ? "promotions"
          : e.labelIds.includes("CATEGORY_SOCIAL")
            ? "social"
            : e.labelIds.includes("SPAM")
              ? "spam"
              : "primary"),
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
