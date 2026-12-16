// @feature Place Search (place-search)
// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature City Note Reports (city-note-reports)
// The Owner's review queue and actions: list City Notes needing attention, override generated
// fields (the generated values stay in their Judgement/Triage rows), publish, hide and unhide.
import { and, desc, eq, isNull, ne, or, sql, type SQL } from 'drizzle-orm';
import { z } from 'zod';
import { hasOpenReports, restoreReported } from './reports';
import { CAPTION_MAX_CHARS } from './analysis/types';
import type { Db } from './db';
import {
  cityNote,
  district,
  judgement,
  municipality,
  neighbourhood,
  quarter,
  triage,
  type Localised,
} from './db/schema';
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_VALUES,
  CATEGORY_IDS,
  RIDICULOUSNESS,
  SEVERITIES,
} from './taxonomy';

export const REVIEW_FILTERS = [
  'needs-review',
  'failed',
  'low-confidence',
  'faces-or-plates',
] as const;
export type ReviewFilter = (typeof REVIEW_FILTERS)[number];

/** Published, but worth a second look: L2 was not sure, or L1's family answer was weak. */
export const LOW_FAMILY_CONFIDENCE = 0.6;

function filterWhere(filter: ReviewFilter): SQL {
  switch (filter) {
    case 'needs-review':
      return eq(cityNote.status, 'needs-review');
    case 'failed':
      return eq(cityNote.status, 'failed');
    case 'low-confidence':
      return and(
        eq(cityNote.status, 'published'),
        or(
          ne(judgement.confidence, 'high'),
          sql`coalesce((${triage.confidences}->>'family')::float, 0) < ${LOW_FAMILY_CONFIDENCE}`,
        ),
      )!;
    case 'faces-or-plates':
      // Public City Notes on which either layer saw a face or a plate: published before the hold
      // existed (ADR 0033), or by the Owner after checking. The pre-launch sweep starts here.
      return and(
        eq(cityNote.status, 'published'),
        isNull(cityNote.hiddenAt),
        or(
          eq(triage.facesVisible, true),
          eq(triage.platesVisible, true),
          eq(judgement.facesVisible, true),
          eq(judgement.platesVisible, true),
        ),
      )!;
  }
}

const reviewColumns = {
  id: cityNote.id,
  photoVersion: cityNote.photoVersion,
  status: cityNote.status,
  hiddenAt: cityNote.hiddenAt,
  capturedAt: cityNote.capturedAt,
  remark: cityNote.remark,
  reviewReason: cityNote.reviewReason,
  agreement: cityNote.agreement,
  qualityFlags: cityNote.qualityFlags,
  duplicateOf: cityNote.duplicateOf,
  outOfArea: cityNote.outOfArea,
  /** The public Location (x = longitude, y = latitude), for the review pin map. */
  location: cityNote.location,
  ingestedAt: cityNote.ingestedAt,
  neighbourhoodNames: neighbourhood.names,
  quarterNames: quarter.names,
  districtNames: district.names,
  municipalityNames: municipality.names,
  address: {
    roadLocal: cityNote.addressRoadLocal,
    roadLatin: cityNote.addressRoadLatin,
    houseNumber: cityNote.addressHouseNumber,
    postcode: cityNote.addressPostcode,
    lookedUpAt: cityNote.geocodedAt,
  },
  override: {
    category: cityNote.overrideCategory,
    severity: cityNote.overrideSeverity,
    ridiculousness: cityNote.overrideRidiculousness,
    caption: cityNote.overrideCaption,
    attributes: cityNote.overrideAttributes,
  },
  generated: {
    model: judgement.model,
    category: judgement.category,
    severity: judgement.severity,
    ridiculousness: judgement.ridiculousness,
    caption: judgement.caption,
    confidence: judgement.confidence,
    observation: judgement.observation,
    errorClass: judgement.errorClass,
    facesVisible: judgement.facesVisible,
    platesVisible: judgement.platesVisible,
  },
  triage: {
    model: triage.model,
    calibrated: triage.calibrated,
    problemVisible: triage.problemVisible,
    family: triage.family,
    attributes: triage.attributes,
    facesVisible: triage.facesVisible,
    platesVisible: triage.platesVisible,
    confidences: triage.confidences,
    errorClass: triage.errorClass,
  },
};

type Row = Awaited<ReturnType<ReturnType<typeof baseQuery>['execute']>>[number];
const NO_GENERATED = Object.fromEntries(
  Object.keys(reviewColumns.generated).map((k) => [k, null]),
) as unknown as NonNullable<Row['generated']>;
const NO_TRIAGE = Object.fromEntries(
  Object.keys(reviewColumns.triage).map((k) => [k, null]),
) as unknown as NonNullable<Row['triage']>;

/** Left joins give null objects when a layer has not run; use all-null fields instead. */
function normalise(r: Row) {
  return { ...r, generated: r.generated ?? NO_GENERATED, triage: r.triage ?? NO_TRIAGE };
}

function baseQuery(db: Db) {
  return db
    .select(reviewColumns)
    .from(cityNote)
    .leftJoin(judgement, eq(judgement.id, cityNote.currentJudgementId))
    .leftJoin(triage, eq(triage.id, cityNote.currentTriageId))
    .leftJoin(neighbourhood, eq(neighbourhood.id, cityNote.neighbourhoodId))
    .leftJoin(quarter, eq(quarter.id, cityNote.quarterId))
    .leftJoin(district, eq(district.id, cityNote.districtId))
    .leftJoin(municipality, eq(municipality.id, cityNote.municipalityId));
}

export async function listReviewQueue(db: Db, filter: ReviewFilter, limit = 50) {
  const rows = await baseQuery(db)
    .where(filterWhere(filter))
    .orderBy(desc(cityNote.statusChangedAt))
    .limit(limit);
  return rows.map(normalise);
}

export async function countReviewQueue(db: Db): Promise<Record<ReviewFilter, number>> {
  const out = {} as Record<ReviewFilter, number>;
  for (const f of REVIEW_FILTERS) {
    const [row] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(cityNote)
      .leftJoin(judgement, eq(judgement.id, cityNote.currentJudgementId))
      .leftJoin(triage, eq(triage.id, cityNote.currentTriageId))
      .where(filterWhere(f));
    out[f] = row?.n ?? 0;
  }
  return out;
}

export async function getReviewNote(db: Db, id: string) {
  const [row] = await baseQuery(db).where(eq(cityNote.id, id));
  return row ? normalise(row) : null;
}

export type ReviewItem = NonNullable<Awaited<ReturnType<typeof getReviewNote>>>;

// ---- actions ---------------------------------------------------------------------------------

/** A missing or empty field means "no Override" (show the generated value). */
const blankToNull = (s: unknown) =>
  s === undefined || (typeof s === 'string' && s.trim() === '') ? null : s;
const optionalText = (max: number) =>
  z.preprocess(
    (s) => blankToNull(typeof s === 'string' ? s.trim() : s),
    z.string().max(max).nullable(),
  );
const optionalEnum = <T extends readonly [string, ...string[]]>(values: T) =>
  z.preprocess(blankToNull, z.enum(values).nullable());

/** One text per Site Language; the languages left blank are not overridden. */
const localisedOverride = (max: number, languages: readonly string[]) =>
  z
    .object(Object.fromEntries(languages.map((l) => [l, optionalText(max)])))
    .nullish()
    .transform((values): Localised | null => {
      const set = Object.entries(values ?? {}).filter((e): e is [string, string] => e[1] !== null);
      return set.length ? Object.fromEntries(set) : null;
    });

export const overridesSchema = (languages: readonly string[]) =>
  z.object({
    category: optionalEnum(CATEGORY_IDS),
    severity: optionalEnum(SEVERITIES),
    ridiculousness: optionalEnum(RIDICULOUSNESS),
    caption: localisedOverride(CAPTION_MAX_CHARS, languages),
    /** Only Attributes that differ from the Triage answer need to be sent. */
    attributes: z
      .partialRecord(z.enum(ATTRIBUTE_IDS), z.enum(ATTRIBUTE_VALUES))
      .nullable()
      .default(null),
  });
/** Raw form values; validated by `overridesSchema`. */
export type OverridesInput = Partial<
  Record<'category' | 'severity' | 'ridiculousness', string | null>
> & {
  caption?: Record<string, string | null> | null;
  attributes?: Record<string, string> | null;
};

export type ActionResult =
  | { ok: true; published?: boolean }
  | { ok: false; error: 'not-found' | 'invalid' | 'not-publishable'; issues?: string[] };

/**
 * Save the Owner's Overrides. The input is the complete Override state (as the review form
 * sends it): a field left out or blank clears that Override. Setting a Category Override on a City Note in `needs-review`
 * publishes it (spec: Owner review queue), unless that Category is `unclassifiable`.
 */
export async function applyOverrides(
  db: Db,
  languages: readonly string[],
  id: string,
  input: OverridesInput,
): Promise<ActionResult> {
  const parsed = overridesSchema(languages).safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: 'invalid',
      issues: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
    };
  }
  const o = parsed.data;
  const attributes = o.attributes && Object.keys(o.attributes).length ? o.attributes : null;
  const [before] = await db
    .select({ status: cityNote.status })
    .from(cityNote)
    .where(eq(cityNote.id, id));
  if (!before) return { ok: false, error: 'not-found' };
  const publish =
    before.status === 'needs-review' && o.category !== null && o.category !== 'unclassifiable';
  await db
    .update(cityNote)
    .set({
      overrideCategory: o.category,
      overrideSeverity: o.severity,
      overrideRidiculousness: o.ridiculousness,
      overrideCaption: o.caption,
      overrideAttributes: attributes,
      ...(publish
        ? { status: 'published' as const, reviewReason: null, statusChangedAt: sql`now()` }
        : {}),
    })
    .where(eq(cityNote.id, id));
  return { ok: true, published: publish };
}

/**
 * Publish as is. Needs an effective Category that is a real problem, plus a Caption in each Site
 * Language (generated or overridden), so the public views never show an empty City Note.
 */
export async function publishNote(
  db: Db,
  languages: readonly string[],
  id: string,
): Promise<ActionResult> {
  const n = await getReviewNote(db, id);
  if (!n) return { ok: false, error: 'not-found' };
  const category = n.override.category ?? n.generated.category;
  const captioned = languages.every((l) => n.override.caption?.[l] ?? n.generated.caption?.[l]);
  if (!category || category === 'unclassifiable' || !captioned) {
    return { ok: false, error: 'not-publishable' };
  }
  await db
    .update(cityNote)
    .set({ status: 'published', reviewReason: null, statusChangedAt: sql`now()` })
    .where(eq(cityNote.id, id));
  return { ok: true, published: true };
}

export async function setHidden(db: Db, id: string, hidden: boolean): Promise<ActionResult> {
  // Unhiding a City Note with open Reports is the Owner's Restore (ADR 0032).
  if (!hidden && (await hasOpenReports(db, id))) return restoreReported(db, id);
  const updated = await db
    .update(cityNote)
    .set({ hiddenAt: hidden ? sql`now()` : null })
    .where(hidden ? and(eq(cityNote.id, id), isNull(cityNote.hiddenAt)) : eq(cityNote.id, id))
    .returning({ id: cityNote.id });
  if (!updated[0]) {
    const [exists] = await db.select({ id: cityNote.id }).from(cityNote).where(eq(cityNote.id, id));
    if (!exists) return { ok: false, error: 'not-found' };
  }
  return { ok: true };
}
