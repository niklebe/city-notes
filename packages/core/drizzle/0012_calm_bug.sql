CREATE TYPE "public"."report_reason" AS ENUM('personal-data', 'wrong-information', 'offensive', 'other');--> statement-breakpoint
CREATE TYPE "public"."report_status" AS ENUM('open', 'dismissed', 'upheld');--> statement-breakpoint
CREATE TABLE "city_note_report" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"note_id" uuid NOT NULL,
	"reason" "report_reason" NOT NULL,
	"text" text,
	"status" "report_status" DEFAULT 'open' NOT NULL,
	"hid_note" boolean DEFAULT false NOT NULL,
	"ip_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone,
	CONSTRAINT "report_text_length" CHECK (char_length("city_note_report"."text") <= 500)
);
--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "reports_cleared_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "city_note_report" ADD CONSTRAINT "city_note_report_note_id_city_note_id_fk" FOREIGN KEY ("note_id") REFERENCES "public"."city_note"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "city_note_report_status_idx" ON "city_note_report" USING btree ("status","note_id");--> statement-breakpoint
CREATE INDEX "city_note_report_hid_idx" ON "city_note_report" USING btree ("hid_note","created_at");