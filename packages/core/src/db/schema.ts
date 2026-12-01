// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// Postgres + PostGIS schema (design.md D9). Triage and Judgement are append-only (ADR 0004);
// every public read goes through the `public_city_note` view, created in a hand-written
// migration so the visibility rule lives in one place.
import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  bigint,
  boolean,
  check,
  customType,
  doublePrecision,
  geometry,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  pgView,
  primaryKey,
  real,
  serial,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

const tsvector = customType<{ data: string }>({
  dataType: () => 'tsvector',
});

/** PostGIS MultiPolygon in WGS 84; read and written as SQL (ST_GeomFromGeoJSON etc.). */
const multiPolygon = customType<{ data: string }>({
  dataType: () => 'geometry(MultiPolygon,4326)',
});

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

export const cityNoteStatus = pgEnum('city_note_status', [
  'uploaded',
  'analysing',
  'published',
  'needs-review',
  'failed',
]);
export const locationSource = pgEnum('location_source', ['device', 'manual-pin']);
export const severity = pgEnum('severity', ['nuisance', 'hazard', 'dangerous']);
export const ridiculousness = pgEnum('ridiculousness', ['mild', 'notable', 'legendary']);
export const judgementConfidence = pgEnum('judgement_confidence', ['low', 'medium', 'high']);
export const suggestionStatus = pgEnum('suggestion_status', [
  'pending',
  'approved',
  'rejected',
  'merged',
]);
export const roadmapStatus = pgEnum('roadmap_status', [
  'open',
  'planned',
  'in-progress',
  'done',
  'declined',
]);

export const district = pgTable(
  'district',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    nameEl: text('name_el').notNull(),
    nameEn: text('name_en').notNull(),
    geom: multiPolygon('geom').notNull(),
    source: text('source').notNull(),
    sourceVersion: text('source_version').notNull(),
  },
  (t) => [index('district_geom_idx').using('gist', t.geom)],
);

export const neighbourhood = pgTable(
  'neighbourhood',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    nameEl: text('name_el').notNull(),
    nameEn: text('name_en').notNull(),
    districtId: integer('district_id').references(() => district.id),
    geom: multiPolygon('geom').notNull(),
    source: text('source').notNull(),
    sourceVersion: text('source_version').notNull(),
  },
  (t) => [index('neighbourhood_geom_idx').using('gist', t.geom)],
);

export const cityNote = pgTable(
  'city_note',
  {
    /** Generated on the phone at capture time; the idempotency key for uploads. */
    id: uuid('id').primaryKey(),
    status: cityNoteStatus('status').notNull().default('uploaded'),
    hiddenAt: timestamp('hidden_at', { withTimezone: true }),
    capturedAt: timestamp('captured_at', { withTimezone: true }).notNull(),
    uploadedAt: timestamp('uploaded_at', { withTimezone: true }).notNull().defaultNow(),
    /** Last Status change; the sweep requeues City Notes stuck in uploaded/analysing. */
    statusChangedAt: timestamp('status_changed_at', { withTimezone: true }).notNull().defaultNow(),
    remark: text('remark'),
    /** Public Location (may be moved by the Owner). */
    location: geometry('location', { type: 'point', mode: 'xy', srid: 4326 }).notNull(),
    /** The device fix as captured; kept when the Owner moves the pin. */
    locationDevice: geometry('location_device', { type: 'point', mode: 'xy', srid: 4326 }),
    accuracyM: real('accuracy_m'),
    locationSource: locationSource('location_source').notNull(),
    outOfArea: boolean('out_of_area').notNull().default(false),
    neighbourhoodId: integer('neighbourhood_id').references(() => neighbourhood.id),
    districtId: integer('district_id').references(() => district.id),
    /** Reserved for the reports change (road-network snapping); no table yet. */
    roadSegmentId: bigint('road_segment_id', { mode: 'number' }),
    /** File extension of the stored original (jpg, png, heic, webp). */
    originalExt: text('original_ext').notNull(),
    phash: bigint('phash', { mode: 'bigint' }),
    duplicateOf: uuid('duplicate_of').references((): AnyPgColumn => cityNote.id),
    /** Set when L0 (ingest) has finished: variants, analysis JPEG, phash, flags, place. */
    ingestedAt: timestamp('ingested_at', { withTimezone: true }),
    /** Analysis run suffix for job ids; a new value (Owner Retry, sweep) means new jobs. */
    analysisRun: text('analysis_run'),
    /** L3 result: agree, disagree or not_checked (no usable Triage). */
    agreement: text('agreement'),
    qualityFlags: text('quality_flags')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    currentTriageId: uuid('current_triage_id').references((): AnyPgColumn => triage.id),
    currentJudgementId: uuid('current_judgement_id').references((): AnyPgColumn => judgement.id),
    reviewReason: text('review_reason'),
    overrideCategory: text('override_category'),
    overrideSeverity: severity('override_severity'),
    overrideRidiculousness: ridiculousness('override_ridiculousness'),
    overrideCaptionEl: text('override_caption_el'),
    overrideCaptionEn: text('override_caption_en'),
    overrideJokeEl: text('override_joke_el'),
    overrideJokeEn: text('override_joke_en'),
    /** Per-Attribute Overrides, merged over the Triage answers ({"on-sidewalk": "yes"}). */
    overrideAttributes:
      jsonb('override_attributes').$type<Record<string, 'yes' | 'no' | 'unsure'>>(),
    /** Full-text document over the effective (overridden) public fields. Maintained by the
     *  `city_note_search_refresh` trigger (migration 0004); never written by app code. */
    searchDoc: tsvector('search_doc'),
    /** Lower-cased, unaccented text of the same fields, for typo-tolerant trigram matching. */
    searchText: text('search_text'),
  },
  (t) => [
    check('remark_length', sql`char_length(${t.remark}) <= 500`),
    index('city_note_location_idx').using('gist', t.location),
    index('city_note_status_idx').on(t.status, t.statusChangedAt),
    index('city_note_captured_at_idx').on(t.capturedAt),
    index('city_note_search_doc_idx').using('gin', t.searchDoc),
    index('city_note_search_text_idx').using('gin', t.searchText.op('gin_trgm_ops')),
  ],
);

/**
 * Category display names for search (Category names are searchable in both languages). Seeded
 * by migration 0004 from CATEGORY_LABELS in taxonomy.ts; an integration test keeps them equal.
 */
export const categoryName = pgTable('category_name', {
  id: text('id').primaryKey(),
  nameEl: text('name_el').notNull(),
  nameEn: text('name_en').notNull(),
});

/** L1 Triage results. Append-only: never updated, one row per run. */
export const triage = pgTable(
  'triage',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    noteId: uuid('note_id')
      .notNull()
      .references(() => cityNote.id),
    model: text('model').notNull(),
    /** False for answers whose confidence is self-reported (the Haiku fallback). */
    calibrated: boolean('calibrated').notNull(),
    promptVersion: text('prompt_version').notNull(),
    taxonomyVersion: text('taxonomy_version').notNull(),
    problemVisible: boolean('problem_visible'),
    family: text('family'),
    attributes: jsonb('attributes').$type<Record<string, 'yes' | 'no' | 'unsure'>>(),
    facesVisible: boolean('faces_visible'),
    platesVisible: boolean('plates_visible'),
    confidences: jsonb('confidences').$type<Record<string, number>>(),
    raw: jsonb('raw'),
    usage: jsonb('usage'),
    costUsd: doublePrecision('cost_usd'),
    errorClass: text('error_class'),
    createdAt: createdAt(),
  },
  (t) => [index('triage_note_idx').on(t.noteId, t.createdAt)],
);

/** L2 Judgement results. Append-only: never updated, one row per run. */
export const judgement = pgTable(
  'judgement',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    noteId: uuid('note_id')
      .notNull()
      .references(() => cityNote.id),
    model: text('model').notNull(),
    promptVersion: text('prompt_version').notNull(),
    taxonomyVersion: text('taxonomy_version').notNull(),
    /** Private: never shown publicly. */
    observation: text('observation'),
    category: text('category'),
    severity: severity('severity'),
    ridiculousness: ridiculousness('ridiculousness'),
    captionEl: text('caption_el'),
    captionEn: text('caption_en'),
    jokeEl: text('joke_el'),
    jokeEn: text('joke_en'),
    confidence: judgementConfidence('confidence'),
    remarkConflict: boolean('remark_conflict'),
    unclassifiableReason: text('unclassifiable_reason'),
    raw: jsonb('raw'),
    usage: jsonb('usage'),
    costUsd: doublePrecision('cost_usd'),
    errorClass: text('error_class'),
    createdAt: createdAt(),
  },
  (t) => [index('judgement_note_idx').on(t.noteId, t.createdAt)],
);

export const suggestion = pgTable(
  'suggestion',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: text('title').notNull(),
    body: text('body'),
    displayName: text('display_name'),
    status: suggestionStatus('status').notNull().default('pending'),
    mergedInto: uuid('merged_into').references((): AnyPgColumn => suggestion.id),
    roadmapStatus: roadmapStatus('roadmap_status').notNull().default('open'),
    ownerResponse: text('owner_response'),
    ipHash: text('ip_hash'),
    createdAt: createdAt(),
  },
  (t) => [
    check('title_length', sql`char_length(${t.title}) between 5 and 100`),
    check('body_length', sql`char_length(${t.body}) <= 1000`),
    check('display_name_length', sql`char_length(${t.displayName}) <= 40`),
    index('suggestion_status_idx').on(t.status, t.roadmapStatus),
  ],
);

export const suggestionVote = pgTable(
  'suggestion_vote',
  {
    suggestionId: uuid('suggestion_id')
      .notNull()
      .references(() => suggestion.id),
    voterId: uuid('voter_id').notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.suggestionId, t.voterId] })],
);

/**
 * The only source for public reads: published, not Hidden, every generated field resolved to
 * its Override. Private fields (observation, confidences, raw output, device Location,
 * accuracy) are not selected. Defined in drizzle/0002_public_city_note_view.sql.
 */
export const publicCityNote = pgView('public_city_note', {
  id: uuid('id').notNull(),
  capturedAt: timestamp('captured_at', { withTimezone: true }).notNull(),
  remark: text('remark'),
  location: geometry('location', { type: 'point', mode: 'xy', srid: 4326 }).notNull(),
  lon: doublePrecision('lon').notNull(),
  lat: doublePrecision('lat').notNull(),
  neighbourhoodId: integer('neighbourhood_id'),
  neighbourhoodSlug: text('neighbourhood_slug'),
  neighbourhoodNameEl: text('neighbourhood_name_el'),
  neighbourhoodNameEn: text('neighbourhood_name_en'),
  districtId: integer('district_id'),
  category: text('category'),
  severity: severity('severity'),
  ridiculousness: ridiculousness('ridiculousness'),
  captionEl: text('caption_el'),
  captionEn: text('caption_en'),
  jokeEl: text('joke_el'),
  jokeEn: text('joke_en'),
  attributes: jsonb('attributes').$type<Record<string, 'yes' | 'no' | 'unsure'>>().notNull(),
  searchDoc: tsvector('search_doc'),
  searchText: text('search_text'),
}).existing();
