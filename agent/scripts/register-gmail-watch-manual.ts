import "dotenv/config";

const TOPIC_NAME = "projects/engram-ai-499413/topics/engram_AI";
const ACCESS_TOKEN = process.argv[2];

if (!ACCESS_TOKEN) {
  console.error("Usage: npx tsx scripts/register-gmail-watch-manual.ts YOUR_ACCESS_TOKEN");
  process.exit(1);
}

console.log("[watch] Registering Gmail watch...");

const response = await fetch(
  "https://gmail.googleapis.com/gmail/v1/users/me/watch",
  {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${ACCESS_TOKEN}`,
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
  console.error("[watch] Failed:", JSON.stringify(data, null, 2));
  process.exit(1);
}

console.log("✓ Gmail watch registered!");
console.log(`  historyId: ${data.historyId}`);
console.log(`  expiration: ${new Date(Number(data.expiration)).toISOString()}`);
