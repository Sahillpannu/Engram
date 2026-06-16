/**
 * register-gmail-watch-direct.ts
 *
 * Registers a Gmail push notification watch by:
 * 1. Setting the Corsair gmail "topic_id" root credential to the Pub/Sub topic
 * 2. Triggering a Corsair runtime refresh so it picks up the topic_id
 * 3. Calling gmail.api.messages.list to trigger any internal watch registration
 *
 * Background: The @corsair-dev/app SDK stores OAuth tokens server-side and
 * never exposes them. The "topic_id" root credential is how Corsair knows
 * which Pub/Sub topic to use for Gmail webhook delivery.
 *
 * Run with:
 *   cd agent
 *   npx tsx scripts/register-gmail-watch-direct.ts
 */

import "dotenv/config";
import { corsairInstance } from "../src/lib/corsair.js";

const TENANT_ID  = "hitesh";
const TOPIC_NAME = "projects/engram-ai-499413/topics/engram_AI";

// Step 1 — Set topic_id root credential for gmail plugin
console.log("[Step 1] Setting gmail topic_id root credential...");
console.log(`  topic_id = ${TOPIC_NAME}`);

await corsairInstance.plugins.credentials.setRoot("gmail", "topic_id", TOPIC_NAME);
console.log("[Step 1] ✓ topic_id set");

// Step 2 — Refresh the Corsair runtime so it picks up the new credential
console.log("\n[Step 2] Refreshing Corsair runtime...");
try {
  const refreshResult = await corsairInstance.runtime.refresh();
  console.log("[Step 2] ✓ Runtime refreshed:", JSON.stringify(refreshResult, null, 2));
} catch (e: any) {
  console.log("[Step 2] Runtime refresh result:", e.message);
}

// Step 3 — Verify credential status
console.log("\n[Step 3] Verifying credential status...");
const creds = await corsairInstance.plugins.credentials.list("gmail", TENANT_ID);
const topicField = creds.fields.find(f => f.field === "topic_id");
console.log("[Step 3] topic_id field:", JSON.stringify(topicField, null, 2));

// Step 4 — Trigger gmail.api.messages.list to warm up the connection
console.log("\n[Step 4] Testing Gmail connection...");
const tenant = corsairInstance.tenant(TENANT_ID);
const listResult = await tenant.run("gmail.api.messages.list", {
  userId: "me",
  maxResults: 3,
  labelIds: ["INBOX"],
});

if (!listResult.success) {
  console.error("[Step 4] Auth missing:", (listResult as any).signInLink);
  process.exit(1);
}

console.log("[Step 4] ✓ Gmail connection OK");

console.log("\n✓ Done! topic_id is configured.");
console.log("  Corsair will use this topic when registering Gmail push notifications.");
console.log("  Make sure your /webhooks endpoint is publicly accessible via ngrok or similar.");
console.log(`\n  Current ngrok tunnel → POST /webhooks?tenantId=${TENANT_ID}`);
