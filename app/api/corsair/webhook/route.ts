import { NextRequest, NextResponse } from "next/server";
import { corsairWebhookEventSchema } from "@/lib/webhook-schemas";
import { verifyWebhookSignature, getWebhookEventId } from "@/lib/webhook-verify";
import { resolveUserIdFromTenantId } from "@/lib/tenant-resolve";
import { db } from "@/lib/db";
import { webhookEvents } from "@/lib/schema";
import { enqueueJob } from "@/lib/job-queue";
import { publishSync } from "@/lib/sync-bus";

function formatEventContent(event: ReturnType<typeof corsairWebhookEventSchema.parse>) {
  switch (event.plugin) {
    case "gmail":
      return {
        text: `Email from: ${event.data?.from}\nSubject: ${event.data?.subject}\n\n${event.data?.body || event.data?.snippet}`,
        type: "email",
        people: event.data?.from ? [event.data.from] : [],
        tags: ["email", "gmail"],
        labels: event.data?.labelIds || [],
        messageId: event.data?.messageId || event.id,
        from: event.data?.from || "",
        subject: event.data?.subject || "",
        snippet: event.data?.snippet || event.data?.body || "",
      };
    case "googlecalendar":
      return {
        text: `Meeting: ${event.data?.summary}\nTime: ${event.data?.start?.dateTime}\nAttendees: ${event.data?.attendees?.map((a) => a.email).join(", ")}\nDescription: ${event.data?.description}`,
        type: "meeting",
        people: event.data?.attendees?.map((a) => a.email) || [],
        tags: ["calendar", "meeting"],
      };
    case "fireflies":
      // Fireflies transcripts should use source: "meeting" for RAG compatibility
      // The agent's search_meeting_transcripts tool filters by source: "meeting"
      return {
        text: `Meeting transcript: ${event.data?.title}\n\n${event.data?.transcript}`,
        type: "meeting",
        people: event.data?.participants || [],
        tags: ["meeting", "transcript", "fireflies"],
      };
    case "slack":
      return {
        text: `Slack message in #${event.data?.channel}: ${event.data?.text}`,
        type: "message",
        people: event.data?.user ? [event.data.user] : [],
        tags: ["slack", "message"],
      };
    default:
      return null;
  }
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature =
    req.headers.get("x-corsair-signature") ||
    req.headers.get("x-webhook-signature") ||
    req.headers.get("x-fireflies-signature");

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const result = corsairWebhookEventSchema.safeParse(parsed);
  if (!result.success) {
    return NextResponse.json({ error: "Invalid webhook payload", details: result.error.flatten() }, { status: 400 });
  }

  const event = result.data;
  const eventId = getWebhookEventId(event.plugin, event.type, event.id, event.tenantId);
  const userId = await resolveUserIdFromTenantId(event.tenantId);

  try {
    await db
      .insert(webhookEvents)
      .values({
        userId,
        tenantId: event.tenantId,
        eventId,
        plugin: event.plugin,
        eventType: event.type,
        rawPayload: event as unknown as Record<string, unknown>,
      })
      .onConflictDoNothing();
  } catch {
    /* duplicate webhook — idempotent */
    return NextResponse.json({ received: true, duplicate: true });
  }

  const content = formatEventContent(event);

  if (content && event.plugin === "gmail") {
    enqueueJob(
      "sync_emails",
      { limit: 25 },
      { userId: userId || undefined, tenantId: event.tenantId }
    ).catch(console.error);

    enqueueJob(
      "triage_email",
      {
        messageId: content.messageId,
        from: content.from,
        subject: content.subject,
        snippet: content.snippet,
      },
      { userId: userId || undefined, tenantId: event.tenantId }
    ).catch(console.error);
  }

  if (content && event.plugin === "googlecalendar") {
    enqueueJob(
      "sync_calendar",
      {},
      { userId: userId || undefined, tenantId: event.tenantId }
    ).catch(console.error);
  }

  // Fireflies webhooks: notify dashboard and optionally forward to agent
  if (content && event.plugin === "fireflies") {
    // Notify dashboard of new meeting transcript
    publishSync(event.tenantId, "meetings_updated", {
      plugin: event.plugin,
      type: event.type,
      meetingId: event.data?.meetingId,
      title: event.data?.title,
    });

    // Forward to agent for proper transcript ingestion (optional - agent webhooks handle this directly)
    // This is a fallback in case Fireflies is configured to hit the Next.js endpoint
    const AGENT_URL = process.env.AGENT_URL || "http://localhost:8000";
    fetch(`${AGENT_URL}/webhooks?tenantId=${event.tenantId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: rawBody,
    }).catch((err) => {
      console.warn("[Webhook] Failed to forward to agent:", err.message);
    });
  }

  if (content?.text) {
    // For Fireflies, use "meeting" as source to match agent's search_meeting_transcripts tool
    // which filters by source: "meeting" (not "fireflies")
    const source = event.plugin === "fireflies" ? "meeting" : event.plugin;

    enqueueJob(
      "ingest_content",
      {
        content: content.text,
        source: source,
        type: content.type,
        metadata: {
          source_id: event.id,
          people: content.people,
          topic_tags: content.tags,
          tenant_id: event.tenantId,
          labels: (content as { labels?: string[] }).labels || [],
        },
        tenant_id: event.tenantId,
      },
      { userId: userId || undefined, tenantId: event.tenantId }
    ).catch(console.error);
  }

  publishSync(event.tenantId, "webhook_received", { plugin: event.plugin, type: event.type });

  return NextResponse.json({ received: true });
}
