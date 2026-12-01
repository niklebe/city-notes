-- @feature Map And List Browsing (browse-map-and-list)
-- Search (design.md D10). Generated DDL above; hand-written below: Category names, the trigger that
-- keeps search_doc/search_text in step with the effective (overridden) public fields, a backfill,
-- and search_text added to the public view.
CREATE TABLE "category_name" (
	"id" text PRIMARY KEY NOT NULL,
	"name_el" text NOT NULL,
	"name_en" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "city_note" ADD COLUMN "search_text" text;--> statement-breakpoint
CREATE INDEX "city_note_search_doc_idx" ON "city_note" USING gin ("search_doc");--> statement-breakpoint
CREATE INDEX "city_note_search_text_idx" ON "city_note" USING gin ("search_text" gin_trgm_ops);--> statement-breakpoint
INSERT INTO category_name (id, name_el, name_en) VALUES
  ('pothole', 'Λακούβα', 'Pothole'),
  ('broken-pavement', 'Σπασμένο πεζοδρόμιο', 'Broken pavement'),
  ('broken-street-furniture', 'Χαλασμένος αστικός εξοπλισμός', 'Broken street furniture'),
  ('broken-lighting', 'Χαλασμένος φωτισμός', 'Broken street light'),
  ('drainage-flooding', 'Αποχέτευση και πλημμύρα', 'Drainage and flooding'),
  ('garbage-overflow', 'Ξεχειλισμένοι κάδοι', 'Overflowing bins'),
  ('dilapidated-building', 'Ερειπωμένο κτίριο', 'Dilapidated building'),
  ('vegetation-obstruction', 'Βλάστηση που εμποδίζει', 'Overgrown vegetation'),
  ('exposed-utilities', 'Εκτεθειμένα δίκτυα', 'Exposed utilities'),
  ('bad-parking', 'Παρκάρισμα όπου να ’ναι', 'Bad parking'),
  ('blocked-sidewalk', 'Κατειλημμένο πεζοδρόμιο', 'Blocked sidewalk'),
  ('illegal-dumping', 'Παράνομη απόρριψη', 'Illegal dumping'),
  ('graffiti-vandalism', 'Γκράφιτι και βανδαλισμός', 'Graffiti and vandalism'),
  ('city-obstruction', 'Εμπόδιο του Δήμου', 'City-made obstruction'),
  ('leftover-hazard', 'Ξεχασμένα υλικά έργων', 'Leftover hazard'),
  ('botched-repair', 'Μπαλωματιά', 'Botched repair'),
  ('unfinished-works', 'Ημιτελή έργα', 'Unfinished works'),
  ('accessibility-failure', 'Αποτυχία προσβασιμότητας', 'Accessibility failure'),
  ('hostile-crossing', 'Εχθρική διάβαση', 'Hostile crossing'),
  ('design-absurdity', 'Σχεδιαστικός παραλογισμός', 'Design absurdity'),
  ('other', 'Άλλο', 'Other'),
  ('unclassifiable', 'Αταξινόμητο', 'Unclassifiable');
--> statement-breakpoint
-- Recomputes both search columns from the effective fields on every insert/update of a City Note.
-- Judgement rows are append-only, and a new Judgement always becomes current via an update of
-- city_note, so this trigger sees every change that matters.
CREATE FUNCTION city_note_search_refresh() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  j judgement%ROWTYPE;
  cat text;
  cap_el text; cap_en text; joke_el text; joke_en text;
  cat_el text; cat_en text; nb_el text; nb_en text;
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
  SELECT name_el, name_en INTO nb_el, nb_en FROM neighbourhood WHERE id = NEW.neighbourhood_id;

  NEW.search_doc :=
       setweight(to_tsvector('greek', unaccent(concat_ws(' ', cap_el, joke_el))), 'A')
    || setweight(to_tsvector('english', unaccent(concat_ws(' ', cap_en, joke_en))), 'A')
    || setweight(to_tsvector('greek', unaccent(concat_ws(' ', cat_el, nb_el))), 'B')
    || setweight(to_tsvector('english', unaccent(concat_ws(' ', cat_en, nb_en))), 'B')
    -- The Remark may be in either language.
    || setweight(to_tsvector('greek', unaccent(coalesce(NEW.remark, ''))), 'C')
    || setweight(to_tsvector('english', unaccent(coalesce(NEW.remark, ''))), 'C');
  NEW.search_text := lower(unaccent(concat_ws(' ',
    cap_el, cap_en, joke_el, joke_en, cat_el, cat_en, nb_el, nb_en, NEW.remark)));
  RETURN NEW;
END
$$;
--> statement-breakpoint
CREATE TRIGGER city_note_search_refresh
  BEFORE INSERT OR UPDATE ON city_note
  FOR EACH ROW EXECUTE FUNCTION city_note_search_refresh();
--> statement-breakpoint
-- Backfill: a no-op update fires the trigger for every existing row.
UPDATE city_note SET id = id;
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
  c.search_text
FROM city_note c
LEFT JOIN judgement j ON j.id = c.current_judgement_id
LEFT JOIN triage t ON t.id = c.current_triage_id
LEFT JOIN neighbourhood n ON n.id = c.neighbourhood_id
WHERE c.status = 'published'
  AND c.hidden_at IS NULL;
