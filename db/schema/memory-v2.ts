/**
 * DB Migration Ownership Notice:
 * Database migrations are managed and applied solely from the Next.js root
 * using drizzle-kit (drizzle.config.ts). The agent service (agent/lib/schema.ts)
 * reads a copy of this schema for query typing purposes but MUST NOT run migrations.
 */
import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  jsonb,
  real,
  boolean,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "../../lib/schema";

// ─── entities ────────────────────────────────────────────────────────────────
// Canonical representation of people, companies, projects, and topics extracted
// from emails, meetings, and calendar events.
export const entities = pgTable(
  "entities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type", {
      enum: ["person", "company", "project", "topic"],
    }).notNull(),
    name: text("name").notNull(),
    // Lowercase + trimmed — used for fast exact-match dedup within a type.
    normalizedName: text("normalized_name").notNull(),
    // Strongest dedup key for persons. Null for companies/projects/topics.
    primaryEmail: text("primary_email"),
    // Rolling AI-generated summary, refreshed by the dream cycle (not at write time).
    summary: text("summary"),
    // 0-100 relationship strength score, recalculated nightly.
    relationshipScore: integer("relationship_score").default(50),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
    lastInteractionAt: timestamp("last_interaction_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    userTypeIdx: index("entities_user_type_idx").on(table.userId, table.type),
    // Unique per (user, email) for person dedup. Partial uniqueness: NULL emails
    // are allowed to repeat — the DB treats each NULL as distinct.
    emailDedupIdx: uniqueIndex("entities_user_email_idx").on(
      table.userId,
      table.primaryEmail
    ),
    // Fast normalized name search scoped to user.
    nameSearchIdx: index("entities_normalized_name_idx").on(
      table.userId,
      table.normalizedName
    ),
  })
);

// ─── relationships ────────────────────────────────────────────────────────────
// Directed edges between entities. "entityA works_at entityB" etc.
// The unique index on (entityAId, relation, entityBId) prevents duplicate facts
// from being inserted each time the same relationship is mentioned in a new email.
export const relationships = pgTable(
  "relationships",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    entityAId: uuid("entity_a_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    // e.g. "works_at", "evaluating", "discussed_with", "reports_to"
    relation: text("relation").notNull(),
    entityBId: uuid("entity_b_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    confidence: real("confidence").default(1.0),
    sourceInteractionId: uuid("source_interaction_id"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    forwardIdx: index("relationships_entity_a_idx").on(table.entityAId),
    reverseIdx: index("relationships_entity_b_idx").on(table.entityBId),
    // Prevents the same (A → rel → B) triple from being inserted multiple times.
    dedupIdx: uniqueIndex("relationships_dedup_idx").on(
      table.entityAId,
      table.relation,
      table.entityBId
    ),
  })
);

// ─── interactions ─────────────────────────────────────────────────────────────
// One row per raw ingested event (email, calendar event, zoom recording,
// fireflies transcript). The unique index on (userId, source, sourceId)
// is the idempotency anchor — used by onConflictDoNothing() at write time.
export const interactions = pgTable(
  "interactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    source: text("source", {
      enum: ["gmail", "calendar", "zoom", "fireflies"],
    }).notNull(),
    // The native ID from the source system (Gmail message ID, Fireflies transcript ID, etc.)
    sourceId: text("source_id").notNull(),
    occurredAt: timestamp("occurred_at").notNull(),
    rawContent: text("raw_content"),
    // Links back to the vector store point so the brief endpoint can correlate.
    qdrantPointId: text("qdrant_point_id"),
    // Short string facts extracted by GPT-4.1, stored here for the timeline view.
    extractedFacts: jsonb("extracted_facts").$type<string[]>().default([]),
    extractionStatus: text("extraction_status", {
      enum: ["pending", "processed", "failed"],
    }).default("pending").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    // Unique constraint used with onConflictDoNothing() for atomic idempotency.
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

// ─── interactionEntities ──────────────────────────────────────────────────────
// Junction table linking interactions to the entities mentioned within them.
// One interaction can reference multiple entities (e.g. an email mentioning
// three people), which is why entityIds in the Qdrant payload is an array.
export const interactionEntities = pgTable(
  "interaction_entities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    interactionId: uuid("interaction_id")
      .notNull()
      .references(() => interactions.id, { onDelete: "cascade" }),
    entityId: uuid("entity_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
  },
  (table) => ({
    uniquePair: uniqueIndex("interaction_entities_pair_idx").on(
      table.interactionId,
      table.entityId
    ),
  })
);

// ─── tasks ────────────────────────────────────────────────────────────────────
// Actionable commitments extracted from interactions by GPT-4.1.
export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    description: text("description").notNull(),
    // The person entity responsible for the task (if named in the interaction).
    ownerEntityId: uuid("owner_entity_id").references(() => entities.id),
    // The entity the task is about (e.g. the person you owe a reply to).
    relatedEntityId: uuid("related_entity_id").references(() => entities.id),
    sourceInteractionId: uuid("source_interaction_id").references(
      () => interactions.id
    ),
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

// ─── insights ─────────────────────────────────────────────────────────────────
// Generated by the nightly dream cycle. Surfaced in the UI for human review.
// Fuzzy merge candidates are written here as "contradiction" type rather than
// being auto-merged — silent auto-merging would corrupt the graph.
export const insights = pgTable("insights", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: text("type", {
    enum: [
      "pattern",
      "overdue_followup",
      "relationship_change",
      "contradiction",
    ],
  }).notNull(),
  content: text("content").notNull(),
  // IDs of entities relevant to this insight (for UI linking).
  relatedEntityIds: jsonb("related_entity_ids")
    .$type<string[]>()
    .default([]),
  generatedAt: timestamp("generated_at").defaultNow(),
  dismissed: boolean("dismissed").default(false),
});
