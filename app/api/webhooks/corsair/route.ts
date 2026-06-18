import { NextResponse } from "next/server";
import { processWebhook } from "corsair";
import { corsairInstance as corsair } from "@/lib/corsair";
import { verifyWebhookSignature, getWebhookEventId } from "@/lib/webhook-verify";
import { resolveUserIdFromTenantId } from "@/lib/tenant-resolve";
import { db } from "@/lib/db";
import { webhookEvents } from "@/lib/schema";
import { enqueueJob } from "@/lib/job-queue";
import { publishSync } from "@/lib/sync-bus";

export async function POST(req: Request) {
  const url = new URL(req.url);
  const tenantId = url.searchParams.get("tenantId");
  if (!tenantId) {
    return NextResponse.json({ error: "Missing tenantId" }, { status: 400 });
  }

  const rawBody = await req.text();
  const headers = Object.fromEntries(req.headers.entries());

  const signature =
    headers["x-corsair-signature"] ||
    headers["x-webhook-signature"] ||
    headers["x-fireflies-signature"];

  if (!verifyWebhookSignature(rawBody, signature || null)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const eventId = getWebhookEventId(
    (body as { plugin?: string }).plugin || "unknown",
    (body as { type?: string }).type || "event",
    (body as { id?: string }).id || crypto.randomUUID(),
    tenantId
  );

  const userId = await resolveUserIdFromTenantId(tenantId);

  try {
    await db
      .insert(webhookEvents)
      .values({
        userId,
        tenantId,
        eventId,
        plugin: (body as { plugin?: string }).plugin,
        eventType: (body as { type?: string }).type,
        rawPayload: body as Record<string, unknown>,
      })
      .onConflictDoNothing();
  } catch {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    const result = await processWebhook(
      corsair,
      headers,
      body as Record<string, unknown>,
      { tenantId }
    );

    if (result.plugin === "gmail" || (body as { plugin?: string }).plugin === "gmail") {
      enqueueJob("sync_emails", { limit: 25 }, { userId: userId || undefined, tenantId }).catch(console.error);
    }
    if (
      result.plugin === "googlecalendar" ||
      (body as { plugin?: string }).plugin === "googlecalendar"
    ) {
      enqueueJob("sync_calendar", {}, { userId: userId || undefined, tenantId }).catch(console.error);
    }

    publishSync(tenantId, "webhook_received", { plugin: result.plugin });

    const responseHeaders = {
      "Content-Type": "application/json",
      ...(result as { responseHeaders?: Record<string, string> }).responseHeaders,
    };

    return new NextResponse(JSON.stringify(result.response || { success: true }), {
      status: (result as { statusCode?: number }).statusCode || 200,
      headers: responseHeaders,
    });
  } catch (error: unknown) {
    console.error("[Corsair Webhook] Processing failed:", error);
    return NextResponse.json({ success: false, error: "Webhook processing failed" }, { status: 500 });
  }
}
