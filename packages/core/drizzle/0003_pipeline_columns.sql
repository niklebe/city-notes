ALTER TABLE "city_note" ADD COLUMN "ingested_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "analysis_run" text;--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "agreement" text;