import "dotenv/config";
import crypto from "crypto";

// Mock the Hono request and response context to simulate server endpoints
async function simulateWebhookEndpoint(headers: Record<string, string>, body: any, customCorsair?: any) {
  const { localCorsair } = await import("./src/lib/corsair.js");
  const { processWebhook } = await import("corsair");
  const { handleWebhook } = await import("./src/webhook-handler.js");

  const tenantId = "hitesh";
  console.log(`\n--- Simulating webhook with headers: ${JSON.stringify(headers)} ---`);

  // Use the custom/mock localCorsair instance if provided (e.g. configured with custom secrets for testing)
  const router = customCorsair || localCorsair;

  try {
    const localResult = await processWebhook(router, headers, body, { tenantId });
    if (localResult && localResult.plugin) {
      console.log(`[ROUTE SUCCESS] Matched via localCorsair: ${localResult.plugin}.${localResult.action}`);
      return { status: 200, data: localResult };
    }

    console.log(`[ROUTE LOG] No match via localCorsair (plugin: ${localResult?.plugin ?? "none"}). Falling back to Google Pub/Sub.`);

    const result = await handleWebhook(headers, body, { tenantId });
    if (result.plugin) {
      console.log(`[ROUTE SUCCESS] Matched via handleWebhook: ${result.plugin}.${result.action}`);
      return { status: 200, data: result };
    } else {
      console.log("[ROUTE WARNING] No plugin matched");
      return { status: 200, data: result };
    }
  } catch (err: any) {
    console.error("[ROUTE ERROR] Failed:", err.message || err);
    return { status: 500, error: err.message };
  }
}

async function runRoutingTests() {
  const { createCorsair } = await import("corsair");
  const { fireflies } = await import("@corsair-dev/fireflies");
  const { zoom } = await import("@corsair-dev/zoom");

  // Create a custom local Corsair router for testing with a defined webhook secret
  const TEST_SECRET = "my-super-secret-webhook-key";
  const customCorsair = createCorsair({
    multiTenancy: true,
    kek: process.env.CORSAIR_API_KEY || "fallback_kek_for_hackathon",
    plugins: [
      zoom(),
      fireflies({
        webhookSecret: TEST_SECRET,
        webhookHooks: {
          transcriptions: {
            transcriptionComplete: {
              after: async (ctx, response: any) => {
                const payload = response?.data || response;
                const { meetingId, clientReferenceId } = payload || {};
                console.log(`[Test Webhook Hook] fireflies.transcriptionComplete fired: meetingId=${meetingId}, clientReferenceId=${clientReferenceId}`);
              }
            }
          }
        }
      })
    ]
  });

  // 1. Simulating Fireflies Webhook (should be matched and signature validated)
  const firefliesBody = {
    eventType: "Transcription", // must be Transcription to match fireflies rules
    meetingId: "mock-meeting-123",
    clientReferenceId: "hitesh"
  };

  const payloadString = JSON.stringify(firefliesBody);
  const correctSignature = crypto.createHmac("sha256", TEST_SECRET).update(payloadString).digest("hex");

  const firefliesHeaders = {
    "content-type": "application/json",
    "x-fireflies-signature": correctSignature
  };

  await simulateWebhookEndpoint(firefliesHeaders, firefliesBody, customCorsair);

  // 2. Simulating Google Pub/Sub Webhook (should not match localCorsair and fall back to Google Pub/Sub)
  const pubSubHeaders = {
    "content-type": "application/json"
  };
  // Base64url encoded payload for {"emailAddress": "hiteshdhayal@gmail.com", "historyId": 12345}
  const payload = Buffer.from(JSON.stringify({
    emailAddress: "hiteshdhayal@gmail.com",
    historyId: 12345
  })).toString("base64");

  const pubSubBody = {
    message: {
      data: payload,
      messageId: "pubsub-msg-999",
      publishTime: new Date().toISOString()
    },
    subscription: "projects/engram-prod/subscriptions/gmail-sub"
  };

  await simulateWebhookEndpoint(pubSubHeaders, pubSubBody);
}

runRoutingTests().catch(console.error);
