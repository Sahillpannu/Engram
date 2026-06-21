ALTER TABLE "cached_emails" ADD COLUMN IF NOT EXISTS "cc_address" text;
--> statement-breakpoint
ALTER TABLE "cached_emails" ADD COLUMN IF NOT EXISTS "text_body" text;
--> statement-breakpoint
ALTER TABLE "cached_emails" ADD COLUMN IF NOT EXISTS "html_body" text;
--> statement-breakpoint
ALTER TABLE "cached_emails" ADD COLUMN IF NOT EXISTS "attachments" jsonb DEFAULT '[]'::jsonb;
