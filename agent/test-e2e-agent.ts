import "dotenv/config";
import { runAgent } from "./src/graph.js";
import { ingestMeetingTranscript } from "./src/ingestion/meetings.js";
import { ensureCollection } from "./src/lib/qdrant.js";

// Helper to drain the agent's generator stream and print execution events
async function executeAgentFlow(message: string, tenantId = "hitesh") {
  console.log(`\n========================================`);
  console.log(`Sending message: "${message}"`);
  console.log(`========================================`);

  try {
    const generator = runAgent({
      message,
      user_id: "demo-user",
      tenant_id: tenantId,
      history: []
    });

    let finalResponse = "";

    for await (const event of generator) {
      const eventName = event.event as string | undefined;

      if (eventName === "on_tool_start") {
        console.log(`[AGENT] Starting Tool: ${event.name}`);
        console.log(`[AGENT] Tool Input:`, JSON.stringify((event.data as any)?.input, null, 2));
      } else if (eventName === "on_tool_end") {
        console.log(`[AGENT] Completed Tool: ${event.name}`);
        console.log(`[AGENT] Tool Output:`, JSON.stringify((event.data as any)?.output, null, 2));
      } else if (eventName === "on_chain_end" && event.name === "responder") {
        const output = (event.data as any)?.output;
        if (output?.final_response) {
          finalResponse = String(output.final_response);
        }
      }
    }

    console.log(`\n[AGENT ANSWER]:\n${finalResponse}`);
  } catch (err: any) {
    console.error("Agent execution failed:", err.message || err);
  }
}

async function runAllTests() {
  console.log("Bootstraping Qdrant collection...");
  await ensureCollection();

  // FLOW 1: Scheduling
  console.log("\n>>> FLOW 1: Scheduling a recorded meeting...");
  await executeAgentFlow("Schedule a recorded meeting with the team tomorrow at 3pm for 30 minutes");

  // FLOW 2: Webhook transcriptionComplete ingestion
  console.log("\n>>> FLOW 2: Simulating Fireflies transcriptionComplete webhook...");
  await ingestMeetingTranscript("hitesh", "mock-transcript-e2e");
  console.log("✓ Webhook meeting ingested into Qdrant.");

  // Ask about yesterday's meeting (should pull from Qdrant via RAG context)
  console.log("\n>>> FLOW 2 (query): Asking about yesterday's meeting...");
  await executeAgentFlow("What did we discuss in yesterday's meeting?");

  // FLOW 3: Action items query (should activate search_meeting_transcripts tool)
  console.log("\n>>> FLOW 3: Asking for action items from meetings...");
  await executeAgentFlow("What are my action items from this week's meetings?");
}

runAllTests().catch(console.error);
