import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";
import { getTenantIdFromPayload, corsairInstance } from "@/lib/corsair";
import { archiveCachedEmail, snoozeCachedEmail } from "@/lib/email-cache";
import { publishSync } from "@/lib/sync-bus";
import { corsairRunWithRetry } from "@/lib/retry-fetch";

export async function POST(req: NextRequest) {
  let payload;
  try {
    payload = await requirePremiumAccess(req);
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unauthorized" },
      { status: 403 }
    );
  }

  const body = (await req.json()) as {
    action?: "archive" | "snooze" | "bulk_archive";
    messageIds?: string[];
    messageId?: string;
    snoozeHours?: number;
  };

  const tenantId = getTenantIdFromPayload(payload.name, payload.email);
  const t = corsairInstance.tenant(tenantId);
  const ids = body.messageIds?.length ? body.messageIds : body.messageId ? [body.messageId] : [];

  if (!ids.length || !body.action) {
    return NextResponse.json({ error: "Missing action or messageIds" }, { status: 400 });
  }

  try {
    for (const messageId of ids) {
      if (body.action === "archive" || body.action === "bulk_archive") {
        await archiveCachedEmail(payload.id, messageId);
        await corsairRunWithRetry(() =>
          t.run("gmail.api.messages.modify", {
            userId: "me",
            id: messageId,
            removeLabelIds: ["INBOX"],
          })
        ).catch(() => {
          /* optimistic local archive even if API fails */
        });
      }

      if (body.action === "snooze") {
        const hours = body.snoozeHours ?? 24;
        const until = new Date(Date.now() + hours * 60 * 60 * 1000);
        await snoozeCachedEmail(payload.id, messageId, until);
      }
    }

    publishSync(tenantId, "emails_updated", { action: body.action, count: ids.length });

    return NextResponse.json({ success: true, archived: ids.length });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Action failed" },
      { status: 500 }
    );
  }
}
