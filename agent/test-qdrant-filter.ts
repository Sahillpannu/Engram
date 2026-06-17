import "dotenv/config";
import { searchMemory } from "./src/rag/store.js";
import { qdrantClient } from "./src/lib/qdrant.js";

async function main() {
  console.log("Running Qdrant search without source filter...");
  try {
    const results = await searchMemory("action items", "hitesh");
    console.log(`✓ Success! Found ${results.length} results.`);
  } catch (err: any) {
    console.error("✗ Search without source filter failed:", err.message || err);
  }

  console.log("\nRunning Qdrant search with source='meeting'...");
  try {
    const results = await searchMemory("action items", "hitesh", "meeting");
    console.log(`✓ Success! Found ${results.length} results.`);
  } catch (err: any) {
    console.error("✗ Search with source='meeting' failed:", err);
    if (err.status) {
      console.log("Status code:", err.status);
    }
  }
}

main().catch(console.error);
