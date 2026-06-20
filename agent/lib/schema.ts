/**
 * DB Migration Ownership Notice:
 * Database migrations are managed and applied solely from the Next.js root
 * using drizzle-kit (drizzle.config.ts). This agent schema is a READ ONLY
 * copy used solely for typing and queries, and MUST NOT run migrations.
 */
import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  integer,
  real,
  boolean,
  unique,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/** Mirrors root `cached_meetings` — keep in sync with lib/schema.ts */
export const cachedMeetings = pgTable(
  "cached_meetings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    tenantId: text("tenant_id").notNull(),
    transcriptId: text("transcript_id").notNull().unique(),
    title: text("title").notNull(),
    date: timestamp("date").notNull(),
    duration: integer("duration").default(0),
    participants: jsonb("participants").$type<string[]>().default([]),
    meetingLink: text("meeting_link"),
    summaryOverview: text("summary_overview"),
    actionItems: jsonb("action_items").$type<string[]>().default([]),
    nextSteps: jsonb("next_steps").$type<string[]>().default([]),
    transcriptText: text("transcript_text"),
    source: text("source").notNull(),
    syncedAt: timestamp("synced_at").defaultNow().notNull(),
  },
  (t) => ({
    uniqTenantTranscript: unique("uniq_tenant_transcript").on(t.tenantId, t.transcriptId),
    tenantDateIdx: index("idx_cached_meetings_tenant_date").on(t.tenantId, t.date),
    userIdIdx: index("idx_cached_meetings_user_id").on(t.userId),
  })
);

/** Minimal users mirror — used to look up corsairTenantId from userId. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  corsairTenantId: text("corsair_tenant_id"),
});

// ─── Memory V2 — mirrors of root db/schema/memory-v2.ts ──────────────────────
// NOTE: The agent schema is READ ONLY for query purposes.
// Migrations are managed exclusively from the Next.js root via drizzle-kit.
// Keep in sync with ../../db/schema/memory-v2.ts when that file changes.

export const entities = pgTable(
  "entities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    type: text("type", {
      enum: ["person", "company", "project", "topic"],
    }).notNull(),
    name: text("name").notNull(),
    normalizedName: text("normalized_name").notNull(),
    primaryEmail: text("primary_email"),
    summary: text("summary"),
    relationshipScore: integer("relationship_score").default(50),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
    lastInteractionAt: timestamp("last_interaction_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    userTypeIdx: index("entities_user_type_idx").on(table.userId, table.type),
    emailDedupIdx: uniqueIndex("entities_user_email_idx").on(
      table.userId,
      table.primaryEmail
    ),
    nameSearchIdx: index("entities_normalized_name_idx").on(
      table.userId,
      table.normalizedName
    ),
  })
);

export const relationships = pgTable(
  "relationships",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    entityAId: uuid("entity_a_id").notNull(),
    relation: text("relation").notNull(),
    entityBId: uuid("entity_b_id").notNull(),
    confidence: real("confidence").default(1.0),
    sourceInteractionId: uuid("source_interaction_id"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    forwardIdx: index("relationships_entity_a_idx").on(table.entityAId),
    reverseIdx: index("relationships_entity_b_idx").on(table.entityBId),
    dedupIdx: uniqueIndex("relationships_dedup_idx").on(
      table.entityAId,
      table.relation,
      table.entityBId
    ),
  })
);

export const interactions = pgTable(
  "interactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    source: text("source", {
      enum: ["gmail", "calendar", "zoom", "fireflies"],
    }).notNull(),
    sourceId: text("source_id").notNull(),
    occurredAt: timestamp("occurred_at").notNull(),
    rawContent: text("raw_content"),
    qdrantPointId: text("qdrant_point_id"),
    extractedFacts: jsonb("extracted_facts").$type<string[]>().default([]),
    extractionStatus: text("extraction_status", {
      enum: ["pending", "processed", "failed"],
    }).default("pending").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    idempotencyIdx: uniqueIndex("interactions_source_idx").on(
      table.userId,
      table.source,
      table.sourceId
    ),
    userTimeIdx: index("interactions_user_time_idx").on(
      table.userId,
      table.occurredAt
    ),
  })
);

export const interactionEntities = pgTable(
  "interaction_entities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    interactionId: uuid("interaction_id").notNull(),
    entityId: uuid("entity_id").notNull(),
  },
  (table) => ({
    uniquePair: uniqueIndex("interaction_entities_pair_idx").on(
      table.interactionId,
      table.entityId
    ),
  })
);

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    description: text("description").notNull(),
    ownerEntityId: uuid("owner_entity_id"),
    relatedEntityId: uuid("related_entity_id"),
    sourceInteractionId: uuid("source_interaction_id"),
    status: text("status", {
      enum: ["pending", "done", "overdue"],
    }).default("pending"),
    dueDate: timestamp("due_date"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    userStatusIdx: index("tasks_user_status_idx").on(
      table.userId,
      table.status
    ),
  })
);

export const insights = pgTable("insights", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull(),
  type: text("type", {
    enum: [
      "pattern",
      "overdue_followup",
      "relationship_change",
      "contradiction",
    ],
  }).notNull(),
  content: text("content").notNull(),
  relatedEntityIds: jsonb("related_entity_ids").$type<string[]>().default([]),
  generatedAt: timestamp("generated_at").defaultNow(),
  dismissed: boolean("dismissed").default(false),
});
