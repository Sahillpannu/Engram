/**
 * Adds full Gmail rendering columns to cached_emails.
 * Run: npx tsx scripts/apply-migration-0004.ts
 */
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.NEON_URL!);

async function main() {
  console.log("[Migration] Extending cached_emails for full Gmail rendering...");

  await sql`ALTER TABLE "cached_emails" ADD COLUMN IF NOT EXISTS "cc_address" text`;
  await sql`ALTER TABLE "cached_emails" ADD COLUMN IF NOT EXISTS "text_body" text`;
  await sql`ALTER TABLE "cached_emails" ADD COLUMN IF NOT EXISTS "html_body" text`;
  await sql`ALTER TABLE "cached_emails" ADD COLUMN IF NOT EXISTS "attachments" jsonb DEFAULT '[]'::jsonb`;

  console.log("[Migration] ✓ cached_emails updated successfully");
}

main().catch((err) => {
  console.error("[Migration] Failed:", err);
  process.exit(1);
});
