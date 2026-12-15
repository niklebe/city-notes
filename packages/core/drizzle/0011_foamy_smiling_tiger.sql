-- @feature City Note Analysis (city-note-analysis)
-- @feature Map And List Browsing (browse-map-and-list)
-- The Owner can replace a photo: the version rides on image URLs so cached copies are bypassed.
ALTER TABLE "city_note" ADD COLUMN "photo_version" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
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
  c.override_caption AS caption_override,
  c.photo_version
FROM city_note c
LEFT JOIN judgement j ON j.id = c.current_judgement_id
LEFT JOIN triage t ON t.id = c.current_triage_id
LEFT JOIN neighbourhood n ON n.id = c.neighbourhood_id
LEFT JOIN district d ON d.id = c.district_id
LEFT JOIN quarter q ON q.id = c.quarter_id
LEFT JOIN municipality m ON m.id = c.municipality_id
WHERE c.status = 'published'
  AND c.hidden_at IS NULL;
