-- @feature City Note Places (city-note-places)
-- Municipality and Quarter tables, the new place foreign keys, and nullable geometry for
-- geocoder-named areas.
CREATE TABLE "municipality" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name_el" text NOT NULL,
	"name_en" text NOT NULL,
	"geom" geometry(MultiPolygon,4326) NOT NULL,
	"source" text NOT NULL,
	"source_version" text NOT NULL,
	CONSTRAINT "municipality_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "quarter" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name_el" text NOT NULL,
	"name_en" text NOT NULL,
	"district_id" integer,
	"municipality_id" integer,
	"official" boolean DEFAULT false NOT NULL,
	"geom" geometry(MultiPolygon,4326),
	"source" text NOT NULL,
	"source_version" text NOT NULL,
	CONSTRAINT "quarter_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "neighbourhood" ALTER COLUMN "geom" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "municipality_id" integer;--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "quarter_id" integer;--> statement-breakpoint
ALTER TABLE "district" ADD COLUMN "municipality_id" integer;--> statement-breakpoint
ALTER TABLE "neighbourhood" ADD COLUMN "quarter_id" integer;--> statement-breakpoint
ALTER TABLE "neighbourhood" ADD COLUMN "municipality_id" integer;--> statement-breakpoint
ALTER TABLE "quarter" ADD CONSTRAINT "quarter_district_id_district_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."district"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quarter" ADD CONSTRAINT "quarter_municipality_id_municipality_id_fk" FOREIGN KEY ("municipality_id") REFERENCES "public"."municipality"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "municipality_geom_idx" ON "municipality" USING gist ("geom");--> statement-breakpoint
CREATE INDEX "quarter_geom_idx" ON "quarter" USING gist ("geom");--> statement-breakpoint
ALTER TABLE "city_note" ADD CONSTRAINT "city_note_municipality_id_municipality_id_fk" FOREIGN KEY ("municipality_id") REFERENCES "public"."municipality"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "city_note" ADD CONSTRAINT "city_note_quarter_id_quarter_id_fk" FOREIGN KEY ("quarter_id") REFERENCES "public"."quarter"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "district" ADD CONSTRAINT "district_municipality_id_municipality_id_fk" FOREIGN KEY ("municipality_id") REFERENCES "public"."municipality"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "neighbourhood" ADD CONSTRAINT "neighbourhood_quarter_id_quarter_id_fk" FOREIGN KEY ("quarter_id") REFERENCES "public"."quarter"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "neighbourhood" ADD CONSTRAINT "neighbourhood_municipality_id_municipality_id_fk" FOREIGN KEY ("municipality_id") REFERENCES "public"."municipality"("id") ON DELETE no action ON UPDATE no action;