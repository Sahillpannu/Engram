import { NextRequest, NextResponse } from "next/server";
import { publishSync } from "@/lib/sync-bus";
import { resolveUserIdFromTenantId } from "@/lib/tenant-resolve";
import { enqueueJob } from "@/lib/job-queue";

const INTERNAL_SECRET = process.env.INTERNAL_WEBHOOK_SECRET || process.env.CORSAIR_WEBHOOK_SECRET;

/** Called by agent service after Gmail Pub/Sub webhook to push SSE updates (no polling). */
export async function POST(req: NextRequest) {
  const auth = req.headers.get("x-internal-secret");
  if (INTERNAL_SECRET && auth !== INTERNAL_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as { tenantId?: string; type?: string };
  const tenantId = body.tenantId || new URL(req.url).searchParams.get("tenantId");

  if (!tenantId) {
    return NextResponse.json({ error: "Missing tenantId" }, { status: 400 });
  }

  const userId = await resolveUserIdFromTenantId(tenantId);

  enqueueJob("sync_emails", { limit: 25 }, { userId: userId || undefined, tenantId }).catch(console.error);
  publishSync(tenantId, body.type || "emails_updated", { tenantId });

  return NextResponse.json({ ok: true });
}
