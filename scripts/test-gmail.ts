import { createClient } from "@corsair-dev/app";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const corsair = createClient({
  apiKey: process.env.CORSAIR_DEV_KEY || process.env.CORSAIR_API_KEY!,
});

async function test() {
  const instance = corsair.instance(
    "f94332be6eb744a7bee6487eb6720d21"
  );

  const tenant = instance.tenant("hitesh");

  console.log("Checking Gmail without orderBy...");
  try {
    const result1 = await tenant.run(
      "gmail.db.messages.search",
      {
        limit: 5
      }
    );
    console.dir(result1, { depth: null });
  } catch (err: any) {
    console.error("Without orderBy failed:", err.message || err);
  }

  console.log("\nChecking Gmail with orderBy internalDate desc...");
  try {
    const result2 = await tenant.run(
      "gmail.db.messages.search",
      {
        limit: 5,
        orderBy: {
          internalDate: "desc"
        }
      }
    );
    console.dir(result2, { depth: null });
  } catch (err: any) {
    console.error("orderBy internalDate desc failed:", err.message || err);
  }

  console.log("\nChecking Gmail with orderBy createdAt desc...");
  try {
    const result3 = await tenant.run(
      "gmail.db.messages.search",
      {
        limit: 5,
        orderBy: {
          createdAt: "desc"
        }
      }
    );
    console.dir(result3, { depth: null });
  } catch (err: any) {
    console.error("orderBy createdAt desc failed:", err.message || err);
  }
}

test().catch(console.error);
