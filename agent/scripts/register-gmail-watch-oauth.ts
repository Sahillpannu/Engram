import "dotenv/config";
import { corsairInstance } from "../src/lib/corsair.js";

const TENANT_ID = "hitesh";
const TOPIC_NAME = "projects/engram-ai-499413/topics/engram_AI";

async function registerGmailWatch() {
  console.log("[watch] Fetching OAuth token from Corsair...");
  
  const tenant = corsairInstance.tenant(TENANT_ID);

  // Step 1: Get a valid access token by making any Gmail call
  // Corsair handles token refresh internally — we just need to extract it
  const testResult = await tenant.run("gmail.api.messages.list", {
    userId: "me",
    maxResults: 1,
  }) as any;

  if (!testResult.success) {
    console.error("[watch] Gmail auth missing. Sign in first:", testResult.signInLink);
    process.exit(1);
  }

  console.log("[watch] Gmail connection verified ✓");

  // Step 2: Get the raw access token via Corsair credentials API
  const tokenResult = await (corsairInstance as any).plugins.credentials
    .get("gmail", TENANT_ID, "access_token")
    .catch(() => null);

  const accessToken = tokenResult?.value;

  if (!accessToken) {
    console.error("[watch] Could not retrieve access token from Corsair.");
    console.log("[watch] Trying alternative: calling watch via Corsair proxy...");
    
    // Alternative: use fetch with token from env if you have it
    console.log("\n[watch] Manual fallback instructions:");
    console.log("  1. Go to https://developers.google.com/oauthplayground");
    console.log("  2. Authorize: https://mail.google.com/");
    console.log("  3. Exchange for tokens, copy Access Token");
    console.log("  4. Run: npx tsx scripts/register-gmail-watch-manual.ts YOUR_ACCESS_TOKEN");
    process.exit(1);
  }

  // Step 3: Call Gmail watch API directly
  console.log("[watch] Calling gmail.users.watch...");
  const response = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/watch",
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        topicName: TOPIC_NAME,
        labelIds: ["INBOX"],
        labelFilterBehavior: "INCLUDE",
      }),
    }
  );

  const data = await response.json() as any;

  if (!response.ok) {
    console.error("[watch] Gmail watch registration failed:", JSON.stringify(data, null, 2));
    process.exit(1);
  }

  console.log("[watch] ✓ Gmail watch registered successfully!");
  console.log(`  historyId: ${data.historyId}`);
  console.log(`  expiration: ${new Date(Number(data.expiration)).toISOString()}`);
  console.log(`  (expires in ~7 days — re-run this script to renew)`);
}

registerGmailWatch().catch(console.error);
