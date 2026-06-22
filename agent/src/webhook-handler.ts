/**
 * webhook-handler.ts
 *
 * Handles incoming Google Pub/Sub push notifications for Gmail.
 *
 * The flow:
 *  1. Google publishes a Pub/Sub notification to this /webhooks endpoint
 *  2. We decode the base64 message to extract historyId + emailAddress
 *  3. We call gmail.api.messages.list via Corsair to trigger a backend sync
 *     of any new messages into the Corsair gmail.db
 *
 * NOTE: This project uses @corsair-dev/app (cloud-hosted Corsair), so
 * processWebhook() from the 'corsair' package is not applicable here.
 * Instead, we manually decode the Pub/Sub payload and drive a gmail sync
 * through the Corsair cloud tenant API.
 */

import { corsairRun } from "./lib/corsair.js";
import { updateWebhookTime } from "./webhook-state.js";
import { cacheDelete, emailListPattern } from "../lib/redis.js";

export interface PubSubMessage {
  data: string;       // base64-encoded JSON
  messageId: string;
  publishTime: string;
}

export interface PubSubBody {
  message?: PubSubMessage;
  subscription?: string;
}

export interface GmailNotificationData {
  emailAddress: string;
  historyId: number;
}

export interface WebhookHandlerResult {
  plugin: string;
  action: string;
  emailAddress?: string;
  historyId?: number;
  messagesSynced?: number;
  responseHeaders?: Record<string, string>;
  response?: unknown;
}

/**
 * Decodes a base64url / base64 Pub/Sub data field into a JS object.
 */
function decodePubSubData(data: string): GmailNotificationData | null {
  try {
    // Pub/Sub data is base64url-encoded
    const decoded = Buffer.from(data, "base64").toString("utf-8");
    return JSON.parse(decoded) as GmailNotificationData;
  } catch {
    return null;
  }
}

/**
 * Processes an incoming Gmail Pub/Sub webhook notification.
 *
 * @param headers  - HTTP request headers (unused here but kept for parity with the route)
 * @param body     - Parsed JSON body from Google Pub/Sub push delivery
 * @param query    - Query params, including optional tenantId
 */
export async function handleWebhook(
  headers: Record<string, string | string[] | undefined>,
  body: Record<string, unknown> | string,
  query: { tenantId?: string; [key: string]: string | string[] | undefined } = {}
): Promise<WebhookHandlerResult> {
  const tenantId = query.tenantId as string | undefined
  if (!tenantId) {
    console.error("[WEBHOOK] Missing tenantId query param — rejecting")
    return {
      plugin: "gmail",
      action: "notification_rejected",
      response: { ok: false, error: "Missing tenantId" },
    }
  }

  // Parse the Pub/Sub envelope
  const pubsub = body as PubSubBody;
  const message = pubsub?.message;

  if (!message?.data) {
    console.log("[WEBHOOK] No Pub/Sub message data — ignoring");
    return { plugin: "gmail", action: "notification", response: { received: true } };
  }

  // Decode the Gmail notification payload
  const gmailData = decodePubSubData(message.data);
  if (!gmailData) {
    console.log("[WEBHOOK] Failed to decode Pub/Sub message data");
    return { plugin: "gmail", action: "notification", response: { received: true } };
  }

  const { emailAddress, historyId } = gmailData;
  console.log(`[WEBHOOK] Gmail notification — email=${emailAddress} historyId=${historyId}`);

  // Trigger a gmail messages sync by fetching the latest messages.
  // The Corsair backend will sync these into gmail.db automatically.
  let messagesSynced = 0;
  try {
    const list = await corsairRun(tenantId, "gmail.api.messages.list", {
      userId: "me",
      maxResults: 25,
      labelIds: ["INBOX"],
      q: "category:primary",
    }) as { messages?: Array<{ id: string }> };

    const messages = list?.messages ?? [];
    messagesSynced = messages.length;
    console.log(`[WEBHOOK] Found ${messagesSynced} messages via gmail.api.messages.list`);

    // Hydrate each message individually so Corsair DB caches subject/from/snippet.
    // This ensures the frontend read path finds full headers and skips re-hydration.
    for (const msg of messages) {
      try {
        await corsairRun(tenantId, "gmail.api.messages.get", {
          userId: "me",
          id: msg.id,
          format: "full",
        });
      } catch (err: unknown) {
        console.error(`[WEBHOOK] Failed to hydrate message ${msg.id}:`, err instanceof Error ? err.message : String(err));
      }
    }

    console.log(`[WEBHOOK] Hydrated ${messagesSynced} messages with full details`);
    updateWebhookTime(tenantId);

    // ── Invalidate Redis inbox cache for this tenant ────────────────────────────
    // Fire-and-forget: cache invalidation must never block the Pub/Sub response.
    cacheDelete(emailListPattern(tenantId)).catch(() => {});
    console.log(`[Cache] Inbox invalidated for tenant=${tenantId}`);
    // ────────────────────────────────────────────────────────────────────────

    // Notify Next.js SSE subscribers (replaces client polling)
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    fetch(`${appUrl}/api/internal/sync-notify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret": process.env.INTERNAL_WEBHOOK_SECRET || process.env.CORSAIR_WEBHOOK_SECRET || "",
      },
      body: JSON.stringify({ tenantId, type: "emails_updated" }),
    }).catch(() => {});

    return {
      plugin: "gmail",
      action: "messages.synced",
      emailAddress,
      historyId,
      messagesSynced,
      response: {
        ok: true,
        emailAddress,
        historyId,
        messagesSynced,
      },
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error("[WEBHOOK] gmail.api.messages.list error:", errMsg);

    // Return success to Pub/Sub (to avoid retries), log the error
    return {
      plugin: "gmail",
      action: "messages.sync_failed",
      emailAddress,
      historyId,
      response: {
        ok: false,
        emailAddress,
        historyId,
        error: errMsg,
      },
    };
  }
}
