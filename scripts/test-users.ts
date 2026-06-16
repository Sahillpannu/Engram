/**
 * scripts/test-users.ts
 *
 * Quick verification script — prints all rows in the Neon `users` table.
 *
 * Usage:
 *   npx tsx scripts/test-users.ts
 */

import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../lib/schema";

const connectionString = process.env.NEON_URL;
if (!connectionString) {
  console.error("Error: NEON_URL is not defined in .env.local");
  process.exit(1);
}

async function main() {
  const sql = neon(connectionString!);
  const db = drizzle(sql, { schema });

  console.log("Connecting to Neon Postgres...");
  const allUsers = await db.select().from(schema.users);

  console.log(`\nUsers in Neon (${allUsers.length} total):`);
  console.log(
    JSON.stringify(
      allUsers.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        authProvider: u.authProvider,
        createdAt: u.createdAt,
      })),
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
