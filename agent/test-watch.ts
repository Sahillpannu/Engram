import "dotenv/config";
import { corsairInstance } from "./src/lib/corsair.js";

async function test() {
  const tenant = corsairInstance.tenant("hitesh");
  try {
    const result = await tenant.run("gmail.api.users.watch", {
      userId: "me",
      labelIds: ["INBOX"],
      topicName: "projects/engram-ai-499413/topics/engram_AI"
    });
    console.log("gmail.api.users.watch result:", result);
  } catch (err: any) {
    console.error("gmail.api.users.watch error:", err.message || err);
  }
}

test();
