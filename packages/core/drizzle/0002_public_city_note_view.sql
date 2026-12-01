-- @feature Platform Infrastructure (platform-infrastructure)
-- @feature Map And List Browsing (browse-map-and-list)
-- The single public read path: published and not Hidden, every generated field resolved to its
-- Override. Private data (observation, confidences, raw output, device Location, accuracy)
-- is deliberately not selected.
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
  c.search_doc
FROM city_note c
LEFT JOIN judgement j ON j.id = c.current_judgement_id
LEFT JOIN triage t ON t.id = c.current_triage_id
LEFT JOIN neighbourhood n ON n.id = c.neighbourhood_id
WHERE c.status = 'published'
  AND c.hidden_at IS NULL;
