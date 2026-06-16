import "dotenv/config";
import { corsairInstance } from "./src/lib/corsair.js";

// Test what gmail.db.messages operations are available
const tenant = corsairInstance.tenant("hitesh");

// Try a few known DB operations
const ops = [
  "gmail.db.messages.list",
  "gmail.db.messages.search",
  "gmail.db.messages.get",
  "gmail.db.threads.list",
  "gmail.db.messages.sync",
  "gmail.api.messages.list",
  "gmail.api.messages.get",
];

for (const op of ops) {
  try {
    const result = await tenant.run(op, {});
    console.log(`✓ ${op}:`, JSON.stringify(result).slice(0, 100));
  } catch (e: any) {
    console.log(`✗ ${op}: ${e.message}`);
  }
}
