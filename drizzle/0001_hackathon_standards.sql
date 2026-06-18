CREATE TABLE IF NOT EXISTS "cached_emails" (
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
	CONSTRAINT "cached_emails_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action,
	CONSTRAINT "uniq_user_corsair_message" UNIQUE("user_id","corsair_message_id")
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cached_emails_user_thread_received" ON "cached_emails" USING btree ("user_id","thread_id","received_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cached_emails_user_received" ON "cached_emails" USING btree ("user_id","received_at");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "cached_calendar_events" (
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
	CONSTRAINT "cached_calendar_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action,
	CONSTRAINT "uniq_user_corsair_event" UNIQUE("user_id","corsair_event_id")
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cached_events_user_start" ON "cached_calendar_events" USING btree ("user_id","start_time");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "webhook_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"tenant_id" text NOT NULL,
	"event_id" text NOT NULL,
	"plugin" text,
	"event_type" text,
	"raw_payload" jsonb NOT NULL,
	"processed_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "webhook_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action,
	CONSTRAINT "uniq_webhook_event" UNIQUE("tenant_id","event_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "job_queue" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"tenant_id" text,
	"job_type" text NOT NULL,
	"payload" jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"last_error" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"processed_at" timestamp,
	CONSTRAINT "job_queue_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_job_queue_status" ON "job_queue" USING btree ("status","created_at");
