-- @feature City Note Places (city-note-places)
-- The street address of the public Location and the state of its lookup.
ALTER TABLE "city_note" ADD COLUMN "address_road_el" text;--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "address_road_en" text;--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "address_house_number" text;--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "address_postcode" text;--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "geocoded_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "geocoded_location" geometry(Point,4326);--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "geocode_attempted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "geocode_result" jsonb;