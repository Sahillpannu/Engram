/**
 * Applies the extraction_status column to the interactions table in Neon.
 *
 * Run: npx tsx scripts/apply-migration-0004-status.ts
 */
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";

const url = process.env.NEON_URL;
if (!url) {
  console.error("[Migration] NEON_URL is not set");
  process.exit(1);
}

const sql = neon(url);

async function main() {
  console.log("[Migration 0004] Adding extraction_status to interactions...");
  try {
    await sql.query(`
      ALTER TABLE "interactions" 
      ADD COLUMN IF NOT EXISTS "extraction_status" text DEFAULT 'pending' NOT NULL;
    `);
    console.log("✓ ALTER TABLE interactions ADD COLUMN extraction_status succeeded.");
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("✗ Failed to add column:", msg);
    throw err;
  }
  console.log("[Migration 0004] Done.");
}

main().catch((err) => {
  console.error("[Migration 0004] Fatal:", err);
  process.exit(1);
});
