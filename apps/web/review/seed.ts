// @feature Design Review (public-visual-design)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// Content for the design review capture, chosen to stress the layout: every Ridiculousness,
// several Categories, long Captions and Remarks, three City Notes on one spot, one outside the
// area, City Notes in the review queue and Suggestions in every moderation state. Photos are
// stored as the public WebP variants (and an analysis JPEG), made by the ingest code, so no EXIF
// is kept. REVIEW_PHOTOS=<dir> uses the Owner's own photos instead of synthetic ones; they are
// re-encoded the same way and never leave the review stack.
// Every row is tagged (Judgement and Triage model, Suggestion ip_hash) so `reset` removes only
// what a review run made.
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { eq, inArray } from 'drizzle-orm';
import type { City } from '@city-notes/core/city';
import { createDb } from '@city-notes/core/db';
import {
  cityNote,
  judgement,
  suggestion,
  suggestionVote,
  triage,
} from '@city-notes/core/db/schema';
import { recomputePlace } from '@city-notes/core/location';
import { processPhoto } from '@city-notes/core/pipeline/image';
import {
  analysisJpegKey,
  createStorage,
  originalKey,
  VARIANT_WIDTHS,
  variantKey,
} from '@city-notes/core/storage';
import { ATTRIBUTE_IDS, CATEGORIES } from '@city-notes/core/taxonomy';
import { testPhoto } from '@city-notes/core/testing/photos';

export const SEED_TAG = 'design-review-seed';

type Text = {
  short: string;
  long: string;
  remark: string;
  suggestion: string;
  body: string;
  /** A long street name, for the address line. */
  road: string;
};

/**
 * Stress text per language code. A Site Language without an entry gets long Latin filler, so the
 * seed works for any City Entry; add an entry when a city's script matters for the layout.
 */
const TEXT: Record<string, Text> = {
  en: {
    short: 'Bin on the zebra crossing.',
    long: 'A lamp post planted in the exact middle of the pavement, leaving a gap a cat would think twice about, while a brand-new bench faces the wall of a closed shop.',
    remark:
      'This one has been here since spring; the council painted around it instead of moving it.',
    suggestion:
      'Let viewers filter the wall by the neighbourhood they live in and save that choice for later',
    body: 'It would be great to see only my own area when I open the site. '.repeat(14),
    road: 'Queen Sophia and King Constantine Avenue',
  },
  el: {
    short: 'Κάδος πάνω στη διάβαση πεζών.',
    long: 'Μια κολόνα φωτισμού φυτεμένη ακριβώς στη μέση του πεζοδρομίου, αφήνοντας ένα κενό που θα δίσταζε να περάσει ακόμα και γάτα, ενώ ένα ολοκαίνουργιο παγκάκι κοιτάζει τον τοίχο ενός κλειστού μαγαζιού.',
    remark: 'Είναι εδώ από την άνοιξη· ο δήμος έβαψε τη διάβαση γύρω του αντί να το μετακινήσει.',
    suggestion:
      'Να μπορεί ο επισκέπτης να φιλτράρει τον τοίχο με τη γειτονιά του και να το θυμάται η σελίδα',
    body: 'Θα ήταν υπέροχο να βλέπω μόνο τη δική μου περιοχή όταν ανοίγω τη σελίδα. '.repeat(12),
    road: 'Λεωφόρος Βασιλίσσης Σοφίας και Βασιλέως Κωνσταντίνου',
  },
};

const FILLER: Text = {
  short: 'Lorem ipsum dolor sit amet.',
  long: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua, ut enim ad minim veniam, quis nostrud exercitation.',
  remark: 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.',
  suggestion: 'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt',
  body: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. '.repeat(16),
  road: 'Leoforos Vasilissis Sofias kai Vasileos Konstantinou',
};

const text = (lang: string) => TEXT[lang] ?? FILLER;
const localised = (city: City, pick: (t: Text) => string) =>
  Object.fromEntries(city.languages.map((l) => [l, pick(text(l))]));
const defaultText = (city: City) => text(city.defaultLanguage);

/** Synthetic photos in the shapes phones produce, or the Owner's own from REVIEW_PHOTOS. */
async function sourcePhotos(count: number): Promise<Buffer[]> {
  const dir = process.env.REVIEW_PHOTOS;
  if (dir) {
    const files = readdirSync(dir)
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      .sort();
    if (!files.length) throw new Error(`REVIEW_PHOTOS: no JPEG, PNG or WebP files in ${dir}`);
    return Array.from({ length: count }, (_, i) =>
      readFileSync(path.join(dir, files[i % files.length]!)),
    );
  }
  const shapes = [
    { width: 2000, height: 1500 },
    { width: 1500, height: 2000 },
    { width: 1600, height: 1600 },
    { width: 2400, height: 1000 },
  ];
  return Promise.all(
    Array.from({ length: count }, (_, i) => testPhoto(100 + i, shapes[i % shapes.length])),
  );
}

export function reviewSeeder(env: Record<string, string>, city: City) {
  const { db, pool } = createDb(env.DATABASE_URL!);
  const storage = createStorage({ ...env, S3_FORCE_PATH_STYLE: true } as never);

  /** Variants and the analysis JPEG only: processPhoto writes no metadata, so no EXIF. */
  async function storePhoto(id: string, photo: Buffer) {
    const images = await processPhoto(photo);
    await Promise.all([
      ...VARIANT_WIDTHS.map((w) =>
        storage.put(variantKey(id, w), images.variants[w], 'image/webp'),
      ),
      storage.put(analysisJpegKey(id), images.analysisJpeg, 'image/jpeg'),
      // The original is replaced by the re-encoded JPEG, so even an Owner view holds no EXIF.
      storage.put(originalKey(id, 'jpg'), images.analysisJpeg, 'image/jpeg'),
    ]);
    return images.phash;
  }

  async function addNote(o: {
    photo: Buffer | null;
    status: 'published' | 'needs-review' | 'failed';
    category: (typeof CATEGORIES)[number];
    ridiculousness: 'mild' | 'notable' | 'legendary';
    caption: Record<string, string>;
    remark?: string;
    at: [number, number];
    outOfArea?: boolean;
    capturedAt: Date;
    reviewReason?: string;
    address?: boolean;
  }) {
    const id = randomUUID();
    const phash = o.photo ? await storePhoto(id, o.photo) : null;
    await db.insert(cityNote).values({
      id,
      status: o.status,
      capturedAt: o.capturedAt,
      location: { x: o.at[0], y: o.at[1] },
      locationSource: 'device',
      accuracyM: 8,
      outOfArea: o.outOfArea ?? false,
      originalExt: 'jpg',
      ingestedAt: o.photo ? new Date() : null,
      // Marked as looked up, so no address lookup is ever queued for seeded rows.
      geocodedAt: new Date(),
      phash,
      remark: o.remark ?? null,
      reviewReason: o.reviewReason ?? null,
      agreement: o.status === 'published' ? 'agree' : 'disagree',
      ...(o.address
        ? {
            addressRoadLocal: text(city.localLanguage).road,
            addressRoadLatin: FILLER.road,
            addressHouseNumber: '128-130',
            addressPostcode: '11521',
          }
        : {}),
    });
    const [t] = await db
      .insert(triage)
      .values({
        noteId: id,
        model: SEED_TAG,
        calibrated: true,
        promptVersion: SEED_TAG,
        taxonomyVersion: SEED_TAG,
        problemVisible: true,
        family: o.category.families[0],
        attributes: Object.fromEntries(
          ATTRIBUTE_IDS.map((a, i) => [a, i % 3 === 0 ? 'yes' : i % 3 === 1 ? 'no' : 'unsure']),
        ),
        confidences: { problem_visible: 0.95, family: 0.9 },
      })
      .returning();
    const [j] = await db
      .insert(judgement)
      .values({
        noteId: id,
        model: SEED_TAG,
        promptVersion: SEED_TAG,
        taxonomyVersion: SEED_TAG,
        category: o.category.id,
        severity: o.ridiculousness === 'legendary' ? 'dangerous' : 'hazard',
        ridiculousness: o.ridiculousness,
        caption: o.caption,
        confidence: 'high',
        observation: 'Seeded for the design review.',
      })
      .returning();
    await db
      .update(cityNote)
      .set({ currentTriageId: t!.id, currentJudgementId: j!.id })
      .where(eq(cityNote.id, id));
    try {
      await recomputePlace(db, id, city);
    } catch {
      // Places are optional for the review: without boundary data the Location has no names.
    }
    return id;
  }

  /** Seeds everything; returns the ids the capture opens directly. */
  async function seed() {
    const published = 24;
    const queued = 4;
    const photos = await sourcePhotos(published + queued);
    const [lon, lat] = city.map.center;
    const levels = ['mild', 'notable', 'legendary'] as const;
    const categories = CATEGORIES.filter((_, i) => i % 3 === 0).slice(0, 8);
    const now = Date.now();
    const day = 86_400_000;

    let longId = '';
    for (let i = 0; i < published; i++) {
      const long = i % 4 === 0;
      // Three on one spot; one outside the area; the rest spread around the map's centre.
      const spot = i < 3;
      const outside = i === published - 1;
      const at: [number, number] = spot
        ? [lon, lat]
        : outside
          ? [city.area.bbox.maxLon + 0.5, city.area.bbox.maxLat + 0.5]
          : [lon + Math.sin(i * 1.7) * 0.03, lat + Math.cos(i * 2.3) * 0.02];
      const id = await addNote({
        photo: photos[i]!,
        status: 'published',
        category: categories[i % categories.length]!,
        ridiculousness: levels[i % levels.length]!,
        caption: localised(city, (t) => (long ? t.long : t.short)),
        remark: i % 7 === 3 ? defaultText(city).remark : undefined,
        at,
        outOfArea: outside,
        capturedAt: new Date(now - i * 9 * day - i * 3_600_000),
        address: i % 2 === 0,
      });
      if (i === 0) longId = id;
    }

    const reasons = ['layer_disagreement', 'no_problem_visible', 'invalid_output'];
    let reviewId = '';
    for (let i = 0; i < queued; i++) {
      const id = await addNote({
        photo: photos[published + i]!,
        status: i === queued - 1 ? 'failed' : 'needs-review',
        category: categories[i]!,
        ridiculousness: levels[i % levels.length]!,
        caption: localised(city, (t) => (i === 0 ? t.long : t.short)),
        remark: i === 0 ? defaultText(city).remark : undefined,
        at: [lon + 0.005 * i, lat - 0.004 * i],
        capturedAt: new Date(now - i * 3_600_000),
        reviewReason: reasons[i],
        address: true,
      });
      if (i === 0) reviewId = id;
    }
    // A City Note whose photo is missing, as the Owner sees after a failed upload.
    await addNote({
      photo: null,
      status: 'needs-review',
      category: categories[0]!,
      ridiculousness: 'mild',
      caption: localised(city, (t) => t.short),
      at: [lon - 0.01, lat],
      capturedAt: new Date(now - 30 * 60_000),
      reviewReason: 'original_missing',
    });

    await seedSuggestions();
    // Text of an approved Suggestion, to tell when the board shows the seeded rows.
    const boardMarker = defaultText(city).suggestion.slice(0, 40);
    return { longId, reviewId, boardMarker };
  }

  async function seedSuggestions() {
    const t = defaultText(city);
    const add = async (
      title: string,
      status: 'pending' | 'approved' | 'rejected' | 'merged',
      extra: Partial<typeof suggestion.$inferInsert> = {},
      votes = 0,
    ) => {
      const [row] = await db
        .insert(suggestion)
        .values({ title: title.slice(0, 100), status, ipHash: SEED_TAG, ...extra })
        .returning({ id: suggestion.id });
      if (votes)
        await db
          .insert(suggestionVote)
          .values(
            Array.from({ length: votes }, () => ({ suggestionId: row!.id, voterId: randomUUID() })),
          );
      return row!.id;
    };
    await add(t.suggestion, 'pending', {
      body: t.body.slice(0, 1000),
      displayName: 'A'.repeat(40),
    });
    await add(t.short, 'pending');
    await add(t.short + ' ' + t.short, 'pending', { body: t.remark });
    const target = await add(
      t.suggestion,
      'approved',
      {
        body: t.body.slice(0, 600),
        roadmapStatus: 'planned',
        ownerResponse: t.remark,
        displayName: 'Viewer',
      },
      128,
    );
    await add(t.short, 'approved', { roadmapStatus: 'open' }, 1);
    await add(
      t.long.slice(0, 100),
      'approved',
      { roadmapStatus: 'in-progress', ownerResponse: t.short },
      17,
    );
    await add(
      t.remark.slice(0, 100),
      'approved',
      { roadmapStatus: 'done', ownerResponse: t.long },
      42,
    );
    await add(
      t.short + ' (2)',
      'approved',
      { roadmapStatus: 'declined', ownerResponse: t.remark },
      3,
    );
    await add(t.short + ' (3)', 'rejected', { body: t.remark });
    await add(t.suggestion + ' (dup)', 'merged', { mergedInto: target });
  }

  /** Removes every row a review run made (and what an interrupted run left behind). */
  async function reset() {
    const rows = await db
      .selectDistinct({ id: judgement.noteId })
      .from(judgement)
      .where(eq(judgement.model, SEED_TAG));
    const ids = rows.map((r) => r.id);
    if (ids.length) {
      await db
        .update(cityNote)
        .set({ currentJudgementId: null, currentTriageId: null })
        .where(inArray(cityNote.id, ids));
      await db.delete(judgement).where(inArray(judgement.noteId, ids));
      await db.delete(triage).where(inArray(triage.noteId, ids));
      await db.delete(cityNote).where(inArray(cityNote.id, ids));
    }
    const sugg = await db
      .select({ id: suggestion.id })
      .from(suggestion)
      .where(eq(suggestion.ipHash, SEED_TAG));
    const sids = sugg.map((s) => s.id);
    if (sids.length) {
      await db.delete(suggestionVote).where(inArray(suggestionVote.suggestionId, sids));
      await db.update(suggestion).set({ mergedInto: null }).where(inArray(suggestion.id, sids));
      await db.delete(suggestion).where(inArray(suggestion.id, sids));
    }
  }

  /** Drop cached City Note data so seeded rows show at once (the worker does the same). The
   *  internal route accepts no other tag; b-screens waits for the feedback board instead. */
  async function revalidate(baseURL: string) {
    const res = await fetch(new URL('/api/internal/revalidate', baseURL), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.REVALIDATE_SECRET}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ tags: ['city-notes'] }),
    });
    if (!res.ok) throw new Error(`revalidate ${res.status}`);
  }

  return { seed, reset, revalidate, close: () => pool.end() };
}
