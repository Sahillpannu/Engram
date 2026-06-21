import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  serial,
  unique,
  boolean,
  integer,
  index,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  name: text("name"),
  authProvider: text("auth_provider"),
  subscriptionStatus: text("subscription_status").default("inactive").notNull(),
  corsairTenantId: text("corsair_tenant_id"),
  connectedIntegrations: jsonb("connected_integrations").$type<string[]>().default([]),
  onboardingComplete: boolean("onboarding_complete").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tenants = pgTable("tenants", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name"),
  ownerUserId: uuid("owner_user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const conversations = pgTable("conversations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id),
  tenantId: uuid("tenant_id").references(() => tenants.id),
  title: text("title"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  conversationId: uuid("conversation_id").references(() => conversations.id),
  role: text("role").notNull(),
  content: text("content").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userIntegrations = pgTable(
  "user_integrations",
  {
    id: serial("id").primaryKey(),
    userId: uuid("user_id")
      .references(() => users.id)
      .notNull(),
    provider: text("provider").notNull(),
    connectedAt: timestamp("connected_at").defaultNow(),
    tenantId: text("tenant_id").notNull(),
  },
  (t) => ({
    uniqUserProvider: unique("uniq_user_provider").on(t.userId, t.provider),
  })
);

/** Local-first email cache — UI reads from here for zero-latency inbox. */
export const cachedEmails = pgTable(
  "cached_emails",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .references(() => users.id)
      .notNull(),
    corsairMessageId: text("corsair_message_id").notNull(),
    threadId: text("thread_id"),
    subject: text("subject"),
    fromAddress: text("from_address"),
    toAddress: text("to_address"),
    ccAddress: text("cc_address"),
    snippet: text("snippet"),
    body: text("body"),
    textBody: text("text_body"),
    htmlBody: text("html_body"),
    attachments: jsonb("attachments")
      .$type<
        Array<{
          filename: string;
          mimeType: string;
          attachmentId: string;
          size: number;
          contentId?: string;
          inline: boolean;
        }>
      >()
      .default([]),
    labelIds: jsonb("label_ids").$type<string[]>().default([]),
    triagePriority: text("triage_priority"),
    receivedAt: timestamp("received_at").notNull(),
    archivedAt: timestamp("archived_at"),
    snoozedUntil: timestamp("snoozed_until"),
    rawPayload: jsonb("raw_payload"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => ({
    uniqUserMessage: unique("uniq_user_corsair_message").on(t.userId, t.corsairMessageId),
    threadReceivedIdx: index("idx_cached_emails_user_thread_received").on(
      t.userId,
      t.threadId,
      t.receivedAt
    ),
    userReceivedIdx: index("idx_cached_emails_user_received").on(t.userId, t.receivedAt),
  })
);

/** Local-first calendar cache. */
export const cachedCalendarEvents = pgTable(
  "cached_calendar_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .references(() => users.id)
      .notNull(),
    corsairEventId: text("corsair_event_id").notNull(),
    summary: text("summary"),
    description: text("description"),
    startTime: timestamp("start_time"),
    endTime: timestamp("end_time"),
    attendees: jsonb("attendees").$type<Array<{ email: string; responseStatus?: string }>>().default([]),
    location: text("location"),
    rawPayload: jsonb("raw_payload"),
    syncedAt: timestamp("synced_at").defaultNow().notNull(),
  },
  (t) => ({
    uniqUserEvent: unique("uniq_user_corsair_event").on(t.userId, t.corsairEventId),
    userStartIdx: index("idx_cached_events_user_start").on(t.userId, t.startTime),
  })
);

/** Idempotent webhook deduplication + raw payload storage. */
export const webhookEvents = pgTable(
  "webhook_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id),
    tenantId: text("tenant_id").notNull(),
    eventId: text("event_id").notNull(),
    plugin: text("plugin"),
    eventType: text("event_type"),
    rawPayload: jsonb("raw_payload").notNull(),
    processedAt: timestamp("processed_at").defaultNow().notNull(),
  },
  (t) => ({
    uniqWebhookEvent: unique("uniq_webhook_event").on(t.tenantId, t.eventId),
  })
);

/** Background job queue for AI triage / embedding (not in webhook thread). */
export const jobQueue = pgTable(
  "job_queue",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id),
    tenantId: text("tenant_id"),
    jobType: text("job_type").notNull(),
    payload: jsonb("payload").notNull(),
    status: text("status").default("pending").notNull(),
    attempts: integer("attempts").default(0).notNull(),
    lastError: text("last_error"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    processedAt: timestamp("processed_at"),
  },
  (t) => ({
    statusIdx: index("idx_job_queue_status").on(t.status, t.createdAt),
  })
);

/** Local-first meeting transcript cache — stores Fireflies/Zoom meeting data. */
export const cachedMeetings = pgTable(
  "cached_meetings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .references(() => users.id)
      .notNull(),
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
    source: text("source").notNull(), // 'fireflies' | 'zoom'
    syncedAt: timestamp("synced_at").defaultNow().notNull(),
  },
  (t) => ({
    uniqTenantTranscript: unique("uniq_tenant_transcript").on(t.tenantId, t.transcriptId),
    tenantDateIdx: index("idx_cached_meetings_tenant_date").on(t.tenantId, t.date),
    userIdIdx: index("idx_cached_meetings_user_id").on(t.userId),
  })
);

/** Tracks last successful Gmail sync time per user+category — persists across Vercel cold starts. */
export const emailSyncState = pgTable(
  "email_sync_state",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .references(() => users.id)
      .notNull(),
    category: text("category").notNull(),
    lastSyncedAt: timestamp("last_synced_at").notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => ({
    uniqUserCategory: unique("uniq_email_sync_state_user_category").on(t.userId, t.category),
    userCategoryIdx: index("idx_email_sync_state_user_category").on(t.userId, t.category),
  })
);

// ─── Memory V2 — Entity Layer ─────────────────────────────────────────────────
// Re-exports all Memory V2 tables (entities, relationships, interactions,
// interactionEntities, tasks, insights) so Drizzle and the Next.js app
// see them as part of the single unified schema.
export * from "../db/schema/memory-v2";
