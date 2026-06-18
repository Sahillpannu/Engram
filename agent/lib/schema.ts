import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  integer,
  unique,
  index,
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

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  corsairTenantId: text("corsair_tenant_id"),
});
