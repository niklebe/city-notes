-- @feature Map And List Browsing (browse-map-and-list)
-- @feature City Note Places (city-note-places)
-- Search covers all four place names and the street address (ADR 0011), and the public view gains
-- the address and the slug and names of each level. Raw lookup answers stay out of it.
CREATE OR REPLACE FUNCTION city_note_search_refresh() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  j judgement%ROWTYPE;
  cat text;
  cap_el text; cap_en text; joke_el text; joke_en text;
  cat_el text; cat_en text;
  places_el text; places_en text; code text;
BEGIN
  IF NEW.current_judgement_id IS NOT NULL THEN
    SELECT * INTO j FROM judgement WHERE id = NEW.current_judgement_id;
  END IF;
  cat := coalesce(NEW.override_category, j.category);
  cap_el := coalesce(NEW.override_caption_el, j.caption_el);
  cap_en := coalesce(NEW.override_caption_en, j.caption_en);
  joke_el := coalesce(NEW.override_joke_el, j.joke_el);
  joke_en := coalesce(NEW.override_joke_en, j.joke_en);
  SELECT name_el, name_en INTO cat_el, cat_en FROM category_name WHERE id = cat;
  SELECT string_agg(p.name_el, ' '), string_agg(p.name_en, ' ') INTO places_el, places_en FROM (
    SELECT name_el, name_en FROM neighbourhood WHERE id = NEW.neighbourhood_id
    UNION ALL SELECT name_el, name_en FROM quarter WHERE id = NEW.quarter_id
    UNION ALL SELECT name_el, name_en FROM district WHERE id = NEW.district_id
    UNION ALL SELECT name_el, name_en FROM municipality WHERE id = NEW.municipality_id
  ) p;
  places_el := concat_ws(' ', NEW.address_road_el, places_el);
  places_en := concat_ws(' ', NEW.address_road_en, places_en);
  -- The house number, and the postcode as written ("106 83") and without its space.
  code := concat_ws(' ', NEW.address_house_number, NEW.address_postcode,
    nullif(replace(NEW.address_postcode, ' ', ''), NEW.address_postcode));

  NEW.search_doc :=
       setweight(to_tsvector('greek', unaccent(concat_ws(' ', cap_el, joke_el))), 'A')
    || setweight(to_tsvector('english', unaccent(concat_ws(' ', cap_en, joke_en))), 'A')
    || setweight(to_tsvector('greek', unaccent(concat_ws(' ', cat_el, places_el, code))), 'B')
    || setweight(to_tsvector('english', unaccent(concat_ws(' ', cat_en, places_en, code))), 'B')
    -- The Remark may be in either language.
    || setweight(to_tsvector('greek', unaccent(coalesce(NEW.remark, ''))), 'C')
    || setweight(to_tsvector('english', unaccent(coalesce(NEW.remark, ''))), 'C');
  NEW.search_text := lower(unaccent(concat_ws(' ',
    cap_el, cap_en, joke_el, joke_en, cat_el, cat_en, places_el, places_en, code, NEW.remark)));
  RETURN NEW;
END
$$;
--> statement-breakpoint
-- New columns can only be appended to a view with CREATE OR REPLACE.
CREATE OR REPLACE VIEW public_city_note AS
SELECT
  c.id,
  c.captured_at,
  c.remark,
  c.location,
  ST_X(c.location) AS lon,
  ST_Y(c.location) AS lat,
  c.neighbourhood_id,
  n.slug AS neighbourhood_slug,
  n.name_el AS neighbourhood_name_el,
  n.name_en AS neighbourhood_name_en,
  c.district_id,
  coalesce(c.override_category, j.category) AS category,
  coalesce(c.override_severity, j.severity) AS severity,
  coalesce(c.override_ridiculousness, j.ridiculousness) AS ridiculousness,
  coalesce(c.override_caption_el, j.caption_el) AS caption_el,
  coalesce(c.override_caption_en, j.caption_en) AS caption_en,
  coalesce(c.override_joke_el, j.joke_el) AS joke_el,
  coalesce(c.override_joke_en, j.joke_en) AS joke_en,
  coalesce(t.attributes, '{}'::jsonb) || coalesce(c.override_attributes, '{}'::jsonb) AS attributes,
  c.search_doc,
  c.search_text,
  d.slug AS district_slug,
  d.name_el AS district_name_el,
  d.name_en AS district_name_en,
  c.quarter_id,
  q.slug AS quarter_slug,
  q.name_el AS quarter_name_el,
  q.name_en AS quarter_name_en,
  c.municipality_id,
  m.slug AS municipality_slug,
  m.name_el AS municipality_name_el,
  m.name_en AS municipality_name_en,
  c.address_road_el,
  c.address_road_en,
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
--> statement-breakpoint
-- Backfill: a no-op update fires the trigger for every existing row.
UPDATE city_note SET id = id;
