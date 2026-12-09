-- @feature City Note Analysis (city-note-analysis)
-- @feature Map And List Browsing (browse-map-and-list)
-- Jokes are dropped (ADR 0025): the Judgement and Override columns go, and the public view gives
-- the Caption Override on its own so the Remark can take the place of a generated Caption. This
-- reshapes stored Judgement rows once; their raw model output keeps the old Jokes. The view and
-- the search trigger read the columns, so they go first and come back at the end.
DROP VIEW public_city_note;--> statement-breakpoint
DROP TRIGGER city_note_search_refresh ON city_note;--> statement-breakpoint
ALTER TABLE "city_note" DROP COLUMN "override_joke";--> statement-breakpoint
ALTER TABLE "judgement" DROP COLUMN "joke";--> statement-breakpoint
CREATE OR REPLACE FUNCTION city_note_search_refresh() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  j judgement%ROWTYPE;
  lang record;
  cat text; cat_name text; places text; code text; words text;
  cap text;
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
    SELECT names ->> lang.code INTO cat_name FROM category_name WHERE id = cat;
    SELECT string_agg(p.names ->> lang.code, ' ') INTO places FROM (
      SELECT names FROM neighbourhood WHERE id = NEW.neighbourhood_id
      UNION ALL SELECT names FROM quarter WHERE id = NEW.quarter_id
      UNION ALL SELECT names FROM district WHERE id = NEW.district_id
      UNION ALL SELECT names FROM municipality WHERE id = NEW.municipality_id
    ) p;
    doc := doc
      || setweight(to_tsvector(lang.config, unaccent(coalesce(cap, ''))), 'A')
      || setweight(to_tsvector(lang.config, unaccent(concat_ws(' ', cat_name, places))), 'B')
      || setweight(to_tsvector(lang.config, unaccent(coalesce(NEW.remark, ''))), 'C');
    words := concat_ws(' ', words, cap, cat_name, places);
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
--> statement-breakpoint
CREATE TRIGGER city_note_search_refresh
  BEFORE INSERT OR UPDATE ON city_note
  FOR EACH ROW EXECUTE FUNCTION city_note_search_refresh();
--> statement-breakpoint
-- Rebuild every search document without the Jokes.
UPDATE city_note SET id = id;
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
  c.address_postcode,
  c.override_caption AS caption_override
FROM city_note c
LEFT JOIN judgement j ON j.id = c.current_judgement_id
LEFT JOIN triage t ON t.id = c.current_triage_id
LEFT JOIN neighbourhood n ON n.id = c.neighbourhood_id
LEFT JOIN district d ON d.id = c.district_id
LEFT JOIN quarter q ON q.id = c.quarter_id
LEFT JOIN municipality m ON m.id = c.municipality_id
WHERE c.status = 'published'
  AND c.hidden_at IS NULL;
