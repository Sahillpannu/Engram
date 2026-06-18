import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";
import { getTenantIdFromPayload } from "@/lib/corsair";
import { syncEmailsFromCorsair, syncCalendarFromCorsair } from "@/lib/email-cache";
import { publishSync } from "@/lib/sync-bus";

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

  const tenantId = getTenantIdFromPayload(payload.name, payload.email);
  const body = (await req.json().catch(() => ({}))) as { type?: "emails" | "calendar" | "all" };
  const type = body.type || "all";

  try {
    let emailCount = 0;
    let calendarCount = 0;

    if (type === "emails" || type === "all") {
      emailCount = await syncEmailsFromCorsair(payload.id, tenantId);
    }
    if (type === "calendar" || type === "all") {
      calendarCount = await syncCalendarFromCorsair(payload.id, tenantId);
    }

    publishSync(tenantId, "sync_complete", { emailCount, calendarCount });

    return NextResponse.json({ success: true, emailCount, calendarCount });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Sync failed" },
      { status: 500 }
    );
  }
}
