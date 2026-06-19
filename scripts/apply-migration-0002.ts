/**
 * Applies the email_sync_state migration directly via the existing db connection.
 * Run: npx tsx scripts/apply-migration-0002.ts
 */
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.NEON_URL!);

async function main() {
  console.log("[Migration] Creating email_sync_state table...");

  await sql`
    CREATE TABLE IF NOT EXISTS "email_sync_state" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "user_id" uuid NOT NULL,
      "category" text NOT NULL,
      "last_synced_at" timestamp NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL,
      CONSTRAINT "email_sync_state_user_id_users_id_fk"
        FOREIGN KEY ("user_id") REFERENCES "public"."users"("id")
        ON DELETE no action ON UPDATE no action,
      CONSTRAINT "uniq_email_sync_state_user_category"
        UNIQUE("user_id", "category")
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS "idx_email_sync_state_user_category"
    ON "email_sync_state" USING btree ("user_id", "category")
  `;

  console.log("[Migration] ✓ email_sync_state table created successfully");
}

main().catch((err) => {
  console.error("[Migration] Failed:", err);
  process.exit(1);
});
