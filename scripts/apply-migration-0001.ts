/**
 * Applies drizzle/0001_hackathon_standards.sql to Neon (non-interactive).
 * Run: npx tsx scripts/apply-migration-0001.ts
 */
import "dotenv/config";
import { readFileSync } from "fs";
import { join } from "path";
import { neon } from "@neondatabase/serverless";

const url = process.env.NEON_URL;
if (!url) {
  console.error("NEON_URL is not set");
  process.exit(1);
}

const sql = neon(url);
const migrationPath = join(process.cwd(), "drizzle", "0001_hackathon_standards.sql");
const raw = readFileSync(migrationPath, "utf-8");

const statements = raw
  .split("--> statement-breakpoint")
  .map((s) => s.trim())
  .filter(Boolean);

async function main() {
  console.log(`Applying ${statements.length} migration statements...`);
  for (const statement of statements) {
    try {
      await sql.query(statement);
      console.log("✓", statement.slice(0, 60).replace(/\s+/g, " ") + "...");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("already exists")) {
        console.log("· skipped (already exists)");
      } else {
        console.error("✗", msg);
        throw err;
      }
    }
  }
  console.log("Migration complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
