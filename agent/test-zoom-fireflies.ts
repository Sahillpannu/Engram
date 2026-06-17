import "dotenv/config";
import { localCorsair } from "./src/lib/corsair.js";
import { dispatchFirefliesBot } from "./src/ingestion/meetings.js";

async function main() {
  const tenantId = "hitesh";
  const t = localCorsair.withTenant(tenantId);
  
  console.log("1. Testing Zoom Meeting Creation via Corsair...");
  try {
    const topic = "Engram E2E Test Meeting";
    const start_time = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // Tomorrow
    const duration = 30;
    
    const meeting = await t.zoom.api.meetings.create({
      topic,
      start_time,
      duration,
      timezone: "Asia/Kolkata",
      agenda: "Testing the Zoom and Fireflies Integration Loop"
    }) as any;
    
    console.log("✓ Zoom Meeting Created successfully!");
    console.log(JSON.stringify(meeting, null, 2));

    console.log("\n2. Testing Fireflies Bot Dispatching...");
    if (meeting && meeting.join_url) {
      const success = await dispatchFirefliesBot(meeting.join_url, topic, tenantId);
      console.log(`✓ Fireflies Bot Dispatch result: ${success}`);
    } else {
      console.error("✗ No join_url returned from Zoom meeting, cannot dispatch bot.");
    }
  } catch (err: any) {
    console.error("✗ Zoom/Fireflies test failed:", err.message || err);
    
    console.log("\nAttempting dry run of dispatchFirefliesBot with a mock URL...");
    const mockUrl = "https://zoom.us/j/1234567890";
    const success = await dispatchFirefliesBot(mockUrl, "Mock Topic", tenantId);
    console.log(`✓ Fireflies Bot Dispatch result (mock): ${success}`);
  }
}

main().catch(console.error);
