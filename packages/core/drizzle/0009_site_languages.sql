-- @feature City Configuration (city-configuration)
-- @feature Map And List Browsing (browse-map-and-list)
-- @feature City Note Places (city-note-places)
-- @feature City Note Analysis (city-note-analysis)
-- Site Languages come from the City Entry: generated and overridden text and every name become
-- maps by language code, the street is stored in local and Latin script, and the database records
-- its city and its languages. Existing rows keep their text under the codes it was written in.
-- This reshapes stored Judgement rows once; they stay append-only (ADR 0004). The view and the
-- search trigger read the old columns, so they go first and come back at the end.
DROP VIEW public_city_note;--> statement-breakpoint
DROP TRIGGER city_note_search_refresh ON city_note;--> statement-breakpoint
CREATE TABLE "deployment" (
	"singleton" boolean PRIMARY KEY DEFAULT true NOT NULL,
	"city_id" text NOT NULL,
	"local_search_config" text NOT NULL,
	CONSTRAINT "deployment_one_row" CHECK ("deployment"."singleton")
);
--> statement-breakpoint
CREATE TABLE "site_language" (
	"code" text PRIMARY KEY NOT NULL,
	"search_config" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "judgement" ADD COLUMN "caption" jsonb;--> statement-breakpoint
ALTER TABLE "judgement" ADD COLUMN "joke" jsonb;--> statement-breakpoint
UPDATE judgement SET
  caption = nullif(jsonb_strip_nulls(jsonb_build_object('el', caption_el, 'en', caption_en)), '{}'::jsonb),
  joke = nullif(jsonb_strip_nulls(jsonb_build_object('el', joke_el, 'en', joke_en)), '{}'::jsonb);
--> statement-breakpoint
ALTER TABLE "judgement" DROP COLUMN "caption_el", DROP COLUMN "caption_en", DROP COLUMN "joke_el", DROP COLUMN "joke_en";--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "override_caption" jsonb;--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "override_joke" jsonb;--> statement-breakpoint
UPDATE city_note SET
  override_caption = nullif(jsonb_strip_nulls(jsonb_build_object('el', override_caption_el, 'en', override_caption_en)), '{}'::jsonb),
  override_joke = nullif(jsonb_strip_nulls(jsonb_build_object('el', override_joke_el, 'en', override_joke_en)), '{}'::jsonb);
--> statement-breakpoint
ALTER TABLE "city_note" DROP COLUMN "override_caption_el", DROP COLUMN "override_caption_en", DROP COLUMN "override_joke_el", DROP COLUMN "override_joke_en";--> statement-breakpoint
ALTER TABLE "city_note" RENAME COLUMN "address_road_el" TO "address_road_local";--> statement-breakpoint
ALTER TABLE "city_note" RENAME COLUMN "address_road_en" TO "address_road_latin";--> statement-breakpoint
-- Looked-up area names and answers are rekeyed the same way; no address is looked up again.
UPDATE city_note SET geocode_result = jsonb_build_object(
  'quarter', CASE WHEN jsonb_typeof(geocode_result -> 'quarter') = 'object' THEN jsonb_build_object(
    'local', geocode_result #> '{quarter,el}', 'latin', geocode_result #> '{quarter,en}') END,
  'neighbourhood', CASE WHEN jsonb_typeof(geocode_result -> 'neighbourhood') = 'object' THEN jsonb_build_object(
    'local', geocode_result #> '{neighbourhood,el}', 'latin', geocode_result #> '{neighbourhood,en}') END,
  'raw', jsonb_build_object('local', geocode_result #> '{raw,el}', 'en', geocode_result #> '{raw,en}'))
WHERE geocode_result IS NOT NULL;
--> statement-breakpoint
ALTER TABLE "municipality" ADD COLUMN "names" jsonb;--> statement-breakpoint
UPDATE municipality SET names = jsonb_build_object('el', name_el, 'en', name_en);--> statement-breakpoint
ALTER TABLE "municipality" ALTER COLUMN "names" SET NOT NULL, DROP COLUMN "name_el", DROP COLUMN "name_en";--> statement-breakpoint
ALTER TABLE "district" ADD COLUMN "names" jsonb;--> statement-breakpoint
UPDATE district SET names = jsonb_build_object('el', name_el, 'en', name_en);--> statement-breakpoint
ALTER TABLE "district" ALTER COLUMN "names" SET NOT NULL, DROP COLUMN "name_el", DROP COLUMN "name_en";--> statement-breakpoint
ALTER TABLE "quarter" ADD COLUMN "names" jsonb;--> statement-breakpoint
UPDATE quarter SET names = jsonb_build_object('el', name_el, 'en', name_en);--> statement-breakpoint
ALTER TABLE "quarter" ALTER COLUMN "names" SET NOT NULL, DROP COLUMN "name_el", DROP COLUMN "name_en";--> statement-breakpoint
ALTER TABLE "neighbourhood" ADD COLUMN "names" jsonb;--> statement-breakpoint
UPDATE neighbourhood SET names = jsonb_build_object('el', name_el, 'en', name_en);--> statement-breakpoint
ALTER TABLE "neighbourhood" ALTER COLUMN "names" SET NOT NULL, DROP COLUMN "name_el", DROP COLUMN "name_en";--> statement-breakpoint
ALTER TABLE "category_name" ADD COLUMN "names" jsonb;--> statement-breakpoint
UPDATE category_name SET names = jsonb_build_object('el', name_el, 'en', name_en);--> statement-breakpoint
ALTER TABLE "category_name" ALTER COLUMN "names" SET NOT NULL, DROP COLUMN "name_el", DROP COLUMN "name_en";--> statement-breakpoint
-- Search (ADR 0011) over the effective public fields in every Site Language, each with its own
-- configuration. The local street uses the local language's, the Latin street and the postcode
-- (also without its space) `simple`. The Remark may be in any Site Language.
CREATE OR REPLACE FUNCTION city_note_search_refresh() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  j judgement%ROWTYPE;
  lang record;
  cat text; cat_name text; places text; code text; words text;
  cap text; joke text;
  local_config regconfig;
  doc tsvector := ''::tsvector;
BEGIN
  IF NEW.current_judgement_id IS NOT NULL THEN
    SELECT * INTO j FROM judgement WHERE id = NEW.current_judgement_id;
  END IF;
  cat := coalesce(NEW.override_category, j.category);
  FOR lang IN SELECT s.code, s.search_config::regconfig AS config FROM site_language s ORDER BY s.code
  LOOP
    cap := coalesce(NEW.override_caption ->> lang.code, j.caption ->> lang.code);
    joke := coalesce(NEW.override_joke ->> lang.code, j.joke ->> lang.code);
    SELECT names ->> lang.code INTO cat_name FROM category_name WHERE id = cat;
    SELECT string_agg(p.names ->> lang.code, ' ') INTO places FROM (
      SELECT names FROM neighbourhood WHERE id = NEW.neighbourhood_id
      UNION ALL SELECT names FROM quarter WHERE id = NEW.quarter_id
      UNION ALL SELECT names FROM district WHERE id = NEW.district_id
      UNION ALL SELECT names FROM municipality WHERE id = NEW.municipality_id
    ) p;
    doc := doc
      || setweight(to_tsvector(lang.config, unaccent(concat_ws(' ', cap, joke))), 'A')
      || setweight(to_tsvector(lang.config, unaccent(concat_ws(' ', cat_name, places))), 'B')
      || setweight(to_tsvector(lang.config, unaccent(coalesce(NEW.remark, ''))), 'C');
    words := concat_ws(' ', words, cap, joke, cat_name, places);
  END LOOP;
  SELECT local_search_config::regconfig INTO local_config FROM deployment;
  code := concat_ws(' ', NEW.address_house_number, NEW.address_postcode,
    nullif(replace(NEW.address_postcode, ' ', ''), NEW.address_postcode));
  NEW.search_doc := doc
    || setweight(to_tsvector(coalesce(local_config, 'simple'::regconfig),
         unaccent(coalesce(NEW.address_road_local, ''))), 'B')
    || setweight(to_tsvector('simple', unaccent(concat_ws(' ', NEW.address_road_latin, code))), 'B');
  NEW.search_text := lower(unaccent(concat_ws(' ',
    words, NEW.address_road_local, NEW.address_road_latin, code, NEW.remark)));
  RETURN NEW;
END
$$;
--> statement-breakpoint
-- The Viewer's search text as one query over every configuration the documents are built with.
CREATE FUNCTION city_search_query(q text) RETURNS tsquery LANGUAGE plpgsql STABLE AS $$
DECLARE
  config regconfig;
  result tsquery := websearch_to_tsquery('simple', unaccent(q));
BEGIN
  FOR config IN
    SELECT search_config::regconfig FROM site_language
    UNION SELECT local_search_config::regconfig FROM deployment
  LOOP
    result := result || websearch_to_tsquery(config, unaccent(q));
  END LOOP;
  RETURN result;
END
$$;
--> statement-breakpoint
CREATE TRIGGER city_note_search_refresh
  BEFORE INSERT OR UPDATE ON city_note
  FOR EACH ROW EXECUTE FUNCTION city_note_search_refresh();
--> statement-breakpoint
CREATE VIEW public_city_note AS
SELECT
  c.id,
  c.captured_at,
  c.remark,
  c.location,
  ST_X(c.location) AS lon,
  ST_Y(c.location) AS lat,
  c.neighbourhood_id,
  n.slug AS neighbourhood_slug,
  n.names AS neighbourhood_names,
  c.district_id,
  coalesce(c.override_category, j.category) AS category,
  coalesce(c.override_severity, j.severity) AS severity,
  coalesce(c.override_ridiculousness, j.ridiculousness) AS ridiculousness,
  coalesce(j.caption, '{}'::jsonb) || coalesce(c.override_caption, '{}'::jsonb) AS caption,
  coalesce(j.joke, '{}'::jsonb) || coalesce(c.override_joke, '{}'::jsonb) AS joke,
  coalesce(t.attributes, '{}'::jsonb) || coalesce(c.override_attributes, '{}'::jsonb) AS attributes,
  c.search_doc,
  c.search_text,
  d.slug AS district_slug,
  d.names AS district_names,
  c.quarter_id,
  q.slug AS quarter_slug,
  q.names AS quarter_names,
  c.municipality_id,
  m.slug AS municipality_slug,
  m.names AS municipality_names,
  c.address_road_local,
  c.address_road_latin,
  c.address_house_number,
  c.address_postcode
FROM city_note c
LEFT JOIN judgement j ON j.id = c.current_judgement_id
LEFT JOIN triage t ON t.id = c.current_triage_id
LEFT JOIN neighbourhood n ON n.id = c.neighbourhood_id
LEFT JOIN district d ON d.id = c.district_id
LEFT JOIN quarter q ON q.id = c.quarter_id
LEFT JOIN municipality m ON m.id = c.municipality_id
WHERE c.status = 'published'
  AND c.hidden_at IS NULL;
