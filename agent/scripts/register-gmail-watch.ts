/**
 * register-gmail-watch.ts
 *
 * Registers a Gmail push notification "watch" for the "hitesh" tenant.
 * Google will publish new-email notifications to the Pub/Sub topic,
 * which in turn calls your /webhooks endpoint.
 *
 * The Corsair gmail plugin provides gmail.api.messages.list and similar
 * operations, but gmail.api.users.watch must be called via Gmail REST API
 * directly using the tenant's OAuth access token via Corsair's credentials.
 *
 * Run once (re-run every 7 days to renew the watch subscription):
 *   npx tsx scripts/register-gmail-watch.ts
 *
 * Alternatively, use the test-watch.ts script which wraps the same call.
 */

import "dotenv/config";
import { corsairInstance } from "../src/lib/corsair.js";

const TENANT_ID  = "hitesh";
const TOPIC_NAME = "projects/engram-ai-499413/topics/engram_AI";

async function registerWatch() {
  console.log(`[watch] Registering Gmail watch for tenant="${TENANT_ID}"`);
  console.log(`[watch] Pub/Sub topic: ${TOPIC_NAME}`);

  const tenant = corsairInstance.tenant(TENANT_ID);

  // NOTE: gmail.api.users.watch is not currently exposed as a Corsair operation.
  // If your Corsair instance does not support this operation, you will get a 404.
  // In that case, use the Google Cloud Console or gcloud CLI to set up the push
  // subscription manually, pointing it to your /webhooks endpoint.
  //
  // Alternatively, you can register the watch via the Gmail REST API directly:
  //   POST https://gmail.googleapis.com/gmail/v1/users/me/watch
  //   Authorization: Bearer <access_token>
  //   { "topicName": "...", "labelIds": ["INBOX"] }

  const result = await tenant.run("gmail.api.users.watch", {
    userId: "me",
    labelIds: ["INBOX"],
    topicName: TOPIC_NAME,
  });

  if (!result.success) {
    const link = (result as { signInLink?: string }).signInLink;
    if (link) {
      console.error(`[watch] Auth required — sign in at: ${link}`);
    } else {
      console.error("[watch] Failed:", JSON.stringify(result, null, 2));
      console.log("\n[watch] NOTE: If you see 'operation_not_found', the Gmail watch endpoint");
      console.log("[watch] is not exposed by your Corsair instance version.");
      console.log("[watch] Please set up the Pub/Sub push subscription manually:");
      console.log("[watch]   1. Go to Google Cloud Console > Pub/Sub > your topic");
      console.log(`[watch]   2. Create a push subscription pointing to your /webhooks endpoint`);
      console.log("[watch]   3. Or call Gmail REST API directly with your OAuth token");
    }
    process.exit(1);
  }

  console.log("[watch] ✓ Gmail watch registered successfully!");
  console.log(JSON.stringify(result.data, null, 2));
}

registerWatch().catch((err) => {
  console.error("[watch] Unexpected error:", err);
  process.exit(1);
});
