/**
 * Applies the Memory V2 entity-layer tables to Neon.
 *
 * This script only creates the six new tables (entities, relationships,
 * interactions, interaction_entities, tasks, insights) and their indexes/FKs.
 * It skips the existing tables that were already applied via migration 0001.
 *
 * Run: npx tsx scripts/apply-migration-0003.ts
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

const statements = [
  // ── entities ────────────────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS "entities" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "user_id" uuid NOT NULL,
    "type" text NOT NULL,
    "name" text NOT NULL,
    "normalized_name" text NOT NULL,
    "primary_email" text,
    "summary" text,
    "relationship_score" integer DEFAULT 50,
    "metadata" jsonb DEFAULT '{}'::jsonb,
    "last_interaction_at" timestamp,
    "created_at" timestamp DEFAULT now(),
    "updated_at" timestamp DEFAULT now(),
    CONSTRAINT "entities_user_id_users_id_fk"
      FOREIGN KEY ("user_id") REFERENCES "public"."users"("id")
      ON DELETE cascade ON UPDATE no action
  )`,

  // ── insights ─────────────────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS "insights" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "user_id" uuid NOT NULL,
    "type" text NOT NULL,
    "content" text NOT NULL,
    "related_entity_ids" jsonb DEFAULT '[]'::jsonb,
    "generated_at" timestamp DEFAULT now(),
    "dismissed" boolean DEFAULT false,
    CONSTRAINT "insights_user_id_users_id_fk"
      FOREIGN KEY ("user_id") REFERENCES "public"."users"("id")
      ON DELETE cascade ON UPDATE no action
  )`,

  // ── interactions ──────────────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS "interactions" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "user_id" uuid NOT NULL,
    "source" text NOT NULL,
    "source_id" text NOT NULL,
    "occurred_at" timestamp NOT NULL,
    "raw_content" text,
    "qdrant_point_id" text,
    "extracted_facts" jsonb DEFAULT '[]'::jsonb,
    "created_at" timestamp DEFAULT now(),
    CONSTRAINT "interactions_user_id_users_id_fk"
      FOREIGN KEY ("user_id") REFERENCES "public"."users"("id")
      ON DELETE cascade ON UPDATE no action
  )`,

  // ── interaction_entities ──────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS "interaction_entities" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "interaction_id" uuid NOT NULL,
    "entity_id" uuid NOT NULL,
    CONSTRAINT "interaction_entities_interaction_id_interactions_id_fk"
      FOREIGN KEY ("interaction_id") REFERENCES "public"."interactions"("id")
      ON DELETE cascade ON UPDATE no action,
    CONSTRAINT "interaction_entities_entity_id_entities_id_fk"
      FOREIGN KEY ("entity_id") REFERENCES "public"."entities"("id")
      ON DELETE cascade ON UPDATE no action
  )`,

  // ── relationships ─────────────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS "relationships" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "user_id" uuid NOT NULL,
    "entity_a_id" uuid NOT NULL,
    "relation" text NOT NULL,
    "entity_b_id" uuid NOT NULL,
    "confidence" real DEFAULT 1,
    "source_interaction_id" uuid,
    "created_at" timestamp DEFAULT now(),
    CONSTRAINT "relationships_user_id_users_id_fk"
      FOREIGN KEY ("user_id") REFERENCES "public"."users"("id")
      ON DELETE cascade ON UPDATE no action,
    CONSTRAINT "relationships_entity_a_id_entities_id_fk"
      FOREIGN KEY ("entity_a_id") REFERENCES "public"."entities"("id")
      ON DELETE cascade ON UPDATE no action,
    CONSTRAINT "relationships_entity_b_id_entities_id_fk"
      FOREIGN KEY ("entity_b_id") REFERENCES "public"."entities"("id")
      ON DELETE cascade ON UPDATE no action
  )`,

  // ── tasks ─────────────────────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS "tasks" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "user_id" uuid NOT NULL,
    "description" text NOT NULL,
    "owner_entity_id" uuid,
    "related_entity_id" uuid,
    "source_interaction_id" uuid,
    "status" text DEFAULT 'pending',
    "due_date" timestamp,
    "created_at" timestamp DEFAULT now(),
    CONSTRAINT "tasks_user_id_users_id_fk"
      FOREIGN KEY ("user_id") REFERENCES "public"."users"("id")
      ON DELETE cascade ON UPDATE no action,
    CONSTRAINT "tasks_owner_entity_id_entities_id_fk"
      FOREIGN KEY ("owner_entity_id") REFERENCES "public"."entities"("id")
      ON DELETE no action ON UPDATE no action,
    CONSTRAINT "tasks_related_entity_id_entities_id_fk"
      FOREIGN KEY ("related_entity_id") REFERENCES "public"."entities"("id")
      ON DELETE no action ON UPDATE no action,
    CONSTRAINT "tasks_source_interaction_id_interactions_id_fk"
      FOREIGN KEY ("source_interaction_id") REFERENCES "public"."interactions"("id")
      ON DELETE no action ON UPDATE no action
  )`,

  // ── indexes ───────────────────────────────────────────────────────────────────
  `CREATE INDEX IF NOT EXISTS "entities_user_type_idx"
    ON "entities" USING btree ("user_id","type")`,

  `CREATE UNIQUE INDEX IF NOT EXISTS "entities_user_email_idx"
    ON "entities" USING btree ("user_id","primary_email")`,

  `CREATE INDEX IF NOT EXISTS "entities_normalized_name_idx"
    ON "entities" USING btree ("user_id","normalized_name")`,

  `CREATE UNIQUE INDEX IF NOT EXISTS "interactions_source_idx"
    ON "interactions" USING btree ("user_id","source","source_id")`,

  `CREATE INDEX IF NOT EXISTS "interactions_user_time_idx"
    ON "interactions" USING btree ("user_id","occurred_at")`,

  `CREATE UNIQUE INDEX IF NOT EXISTS "interaction_entities_pair_idx"
    ON "interaction_entities" USING btree ("interaction_id","entity_id")`,

  `CREATE INDEX IF NOT EXISTS "relationships_entity_a_idx"
    ON "relationships" USING btree ("entity_a_id")`,

  `CREATE INDEX IF NOT EXISTS "relationships_entity_b_idx"
    ON "relationships" USING btree ("entity_b_id")`,

  `CREATE UNIQUE INDEX IF NOT EXISTS "relationships_dedup_idx"
    ON "relationships" USING btree ("entity_a_id","relation","entity_b_id")`,

  `CREATE INDEX IF NOT EXISTS "tasks_user_status_idx"
    ON "tasks" USING btree ("user_id","status")`,
];

async function main() {
  console.log("[Migration 0003] Applying Memory V2 entity layer...");
  let applied = 0;

  for (const stmt of statements) {
    const preview = stmt.replace(/\s+/g, " ").trim().slice(0, 70);
    try {
      await sql.query(stmt);
      console.log(`✓ ${preview}...`);
      applied++;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.toLowerCase().includes("already exists") ||
        msg.toLowerCase().includes("duplicate")
      ) {
        console.log(`· skipped (already exists): ${preview}...`);
      } else {
        console.error(`✗ ${preview}...`);
        console.error("  Error:", msg);
        throw err;
      }
    }
  }

  console.log(`\n[Migration 0003] Done. Applied ${applied}/${statements.length} statements.`);
}

main().catch((err) => {
  console.error("[Migration 0003] Fatal:", err);
  process.exit(1);
});
