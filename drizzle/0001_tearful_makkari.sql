CREATE TABLE "cached_calendar_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"corsair_event_id" text NOT NULL,
	"summary" text,
	"description" text,
	"start_time" timestamp,
	"end_time" timestamp,
	"attendees" jsonb DEFAULT '[]'::jsonb,
	"location" text,
	"raw_payload" jsonb,
	"synced_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uniq_user_corsair_event" UNIQUE("user_id","corsair_event_id")
);
--> statement-breakpoint
CREATE TABLE "cached_emails" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"corsair_message_id" text NOT NULL,
	"thread_id" text,
	"subject" text,
	"from_address" text,
	"to_address" text,
	"snippet" text,
	"body" text,
	"label_ids" jsonb DEFAULT '[]'::jsonb,
	"triage_priority" text,
	"received_at" timestamp NOT NULL,
	"archived_at" timestamp,
	"snoozed_until" timestamp,
	"raw_payload" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uniq_user_corsair_message" UNIQUE("user_id","corsair_message_id")
);
--> statement-breakpoint
CREATE TABLE "cached_meetings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"tenant_id" text NOT NULL,
	"transcript_id" text NOT NULL,
	"title" text NOT NULL,
	"date" timestamp NOT NULL,
	"duration" integer DEFAULT 0,
	"participants" jsonb DEFAULT '[]'::jsonb,
	"meeting_link" text,
	"summary_overview" text,
	"action_items" jsonb DEFAULT '[]'::jsonb,
	"next_steps" jsonb DEFAULT '[]'::jsonb,
	"transcript_text" text,
	"source" text NOT NULL,
	"synced_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "cached_meetings_transcript_id_unique" UNIQUE("transcript_id"),
	CONSTRAINT "uniq_tenant_transcript" UNIQUE("tenant_id","transcript_id")
);
--> statement-breakpoint
CREATE TABLE "email_sync_state" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"category" text NOT NULL,
	"last_synced_at" timestamp NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uniq_email_sync_state_user_category" UNIQUE("user_id","category")
);
--> statement-breakpoint
CREATE TABLE "job_queue" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"tenant_id" text,
	"job_type" text NOT NULL,
	"payload" jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"last_error" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"processed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "user_integrations" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"provider" text NOT NULL,
	"connected_at" timestamp DEFAULT now(),
	"tenant_id" text NOT NULL,
	CONSTRAINT "uniq_user_provider" UNIQUE("user_id","provider")
);
--> statement-breakpoint
CREATE TABLE "webhook_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"tenant_id" text NOT NULL,
	"event_id" text NOT NULL,
	"plugin" text,
	"event_type" text,
	"raw_payload" jsonb NOT NULL,
	"processed_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uniq_webhook_event" UNIQUE("tenant_id","event_id")
);
--> statement-breakpoint
CREATE TABLE "entities" (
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
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "insights" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"type" text NOT NULL,
	"content" text NOT NULL,
	"related_entity_ids" jsonb DEFAULT '[]'::jsonb,
	"generated_at" timestamp DEFAULT now(),
	"dismissed" boolean DEFAULT false
);
--> statement-breakpoint
CREATE TABLE "interaction_entities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"interaction_id" uuid NOT NULL,
	"entity_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "interactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"source" text NOT NULL,
	"source_id" text NOT NULL,
	"occurred_at" timestamp NOT NULL,
	"raw_content" text,
	"qdrant_point_id" text,
	"extracted_facts" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "relationships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"entity_a_id" uuid NOT NULL,
	"relation" text NOT NULL,
	"entity_b_id" uuid NOT NULL,
	"confidence" real DEFAULT 1,
	"source_interaction_id" uuid,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"description" text NOT NULL,
	"owner_entity_id" uuid,
	"related_entity_id" uuid,
	"source_interaction_id" uuid,
	"status" text DEFAULT 'pending',
	"due_date" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "subscription_status" text DEFAULT 'inactive' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "corsair_tenant_id" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "connected_integrations" jsonb DEFAULT '[]'::jsonb;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "onboarding_complete" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "cached_calendar_events" ADD CONSTRAINT "cached_calendar_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cached_emails" ADD CONSTRAINT "cached_emails_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cached_meetings" ADD CONSTRAINT "cached_meetings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_sync_state" ADD CONSTRAINT "email_sync_state_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_queue" ADD CONSTRAINT "job_queue_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_integrations" ADD CONSTRAINT "user_integrations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webhook_events" ADD CONSTRAINT "webhook_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entities" ADD CONSTRAINT "entities_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "insights" ADD CONSTRAINT "insights_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interaction_entities" ADD CONSTRAINT "interaction_entities_interaction_id_interactions_id_fk" FOREIGN KEY ("interaction_id") REFERENCES "public"."interactions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interaction_entities" ADD CONSTRAINT "interaction_entities_entity_id_entities_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."entities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interactions" ADD CONSTRAINT "interactions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relationships" ADD CONSTRAINT "relationships_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relationships" ADD CONSTRAINT "relationships_entity_a_id_entities_id_fk" FOREIGN KEY ("entity_a_id") REFERENCES "public"."entities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relationships" ADD CONSTRAINT "relationships_entity_b_id_entities_id_fk" FOREIGN KEY ("entity_b_id") REFERENCES "public"."entities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_owner_entity_id_entities_id_fk" FOREIGN KEY ("owner_entity_id") REFERENCES "public"."entities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_related_entity_id_entities_id_fk" FOREIGN KEY ("related_entity_id") REFERENCES "public"."entities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_source_interaction_id_interactions_id_fk" FOREIGN KEY ("source_interaction_id") REFERENCES "public"."interactions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_cached_events_user_start" ON "cached_calendar_events" USING btree ("user_id","start_time");--> statement-breakpoint
CREATE INDEX "idx_cached_emails_user_thread_received" ON "cached_emails" USING btree ("user_id","thread_id","received_at");--> statement-breakpoint
CREATE INDEX "idx_cached_emails_user_received" ON "cached_emails" USING btree ("user_id","received_at");--> statement-breakpoint
CREATE INDEX "idx_cached_meetings_tenant_date" ON "cached_meetings" USING btree ("tenant_id","date");--> statement-breakpoint
CREATE INDEX "idx_cached_meetings_user_id" ON "cached_meetings" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_email_sync_state_user_category" ON "email_sync_state" USING btree ("user_id","category");--> statement-breakpoint
CREATE INDEX "idx_job_queue_status" ON "job_queue" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "entities_user_type_idx" ON "entities" USING btree ("user_id","type");--> statement-breakpoint
CREATE UNIQUE INDEX "entities_user_email_idx" ON "entities" USING btree ("user_id","primary_email");--> statement-breakpoint
CREATE INDEX "entities_normalized_name_idx" ON "entities" USING btree ("user_id","normalized_name");--> statement-breakpoint
CREATE UNIQUE INDEX "interaction_entities_pair_idx" ON "interaction_entities" USING btree ("interaction_id","entity_id");--> statement-breakpoint
CREATE UNIQUE INDEX "interactions_source_idx" ON "interactions" USING btree ("user_id","source","source_id");--> statement-breakpoint
CREATE INDEX "interactions_user_time_idx" ON "interactions" USING btree ("user_id","occurred_at");--> statement-breakpoint
CREATE INDEX "relationships_entity_a_idx" ON "relationships" USING btree ("entity_a_id");--> statement-breakpoint
CREATE INDEX "relationships_entity_b_idx" ON "relationships" USING btree ("entity_b_id");--> statement-breakpoint
CREATE UNIQUE INDEX "relationships_dedup_idx" ON "relationships" USING btree ("entity_a_id","relation","entity_b_id");--> statement-breakpoint
CREATE INDEX "tasks_user_status_idx" ON "tasks" USING btree ("user_id","status");