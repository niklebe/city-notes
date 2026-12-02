// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// Seeds published City Notes straight into the dev database for public-page tests, and removes
// them afterwards. Photos are not uploaded: the wall only needs rows (images may 404).
import { randomUUID } from 'node:crypto';
import { eq, inArray } from 'drizzle-orm';
import { resolveCity } from '@city-notes/core/city';
import { createDb } from '@city-notes/core/db';
import { cityNote, judgement, triage } from '@city-notes/core/db/schema';
import { recomputePlace } from '@city-notes/core/location';
import { envExample } from '../playwright.config';

const env = envExample as Record<string, string>;
const city = resolveCity(env.CITY);

export function publicSeeder() {
  const { db, pool } = createDb(env.DATABASE_URL!);
  const ids: string[] = [];

  async function seed(opts: {
    ridiculousness: 'mild' | 'notable' | 'legendary';
    category?: string;
    captionEn?: string;
    capturedAt?: Date;
    at?: [number, number];
    /** Place the City Note by the seeded boundaries, with this street. */
    street?: { el: string; en: string };
  }) {
    const id = randomUUID();
    ids.push(id);
    const [lon, lat] = opts.at ?? [
      23.7317 + (Math.random() - 0.5) * 0.01,
      37.9792 + (Math.random() - 0.5) * 0.01,
    ];
    await db.insert(cityNote).values({
      id,
      status: 'published',
      capturedAt: opts.capturedAt ?? new Date(),
      location: { x: lon, y: lat },
      locationSource: 'device',
      originalExt: 'jpg',
      ingestedAt: new Date(),
      // So a running stack's worker never looks up test rows.
      geocodedAt: new Date(),
      ...(opts.street && {
        addressRoadLocal: opts.street.el,
        addressRoadLatin: opts.street.en,
        addressHouseNumber: '12',
        addressPostcode: '106 73',
      }),
    });
    if (opts.street) await recomputePlace(db, id, city);
    const [t] = await db
      .insert(triage)
      .values({
        noteId: id,
        model: 'e2e',
        calibrated: true,
        promptVersion: 'p',
        taxonomyVersion: 't',
        attributes: { 'on-sidewalk': 'yes' },
      })
      .returning();
    const [j] = await db
      .insert(judgement)
      .values({
        noteId: id,
        model: 'e2e',
        promptVersion: 'p',
        taxonomyVersion: 't',
        category: opts.category ?? 'broken-pavement',
        severity: 'hazard',
        ridiculousness: opts.ridiculousness,
        caption: { el: 'Δοκιμαστική λεζάντα.', en: opts.captionEn ?? 'A test caption.' },
        joke: { el: 'Δοκιμαστικό αστείο.', en: 'A test joke.' },
        confidence: 'high',
      })
      .returning();
    await db
      .update(cityNote)
      .set({ currentTriageId: t!.id, currentJudgementId: j!.id })
      .where(eq(cityNote.id, id));
    return id;
  }

  /** Drop cached public data so the new rows show at once (the worker does the same). */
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

  async function cleanup() {
    if (ids.length) {
      await db
        .update(cityNote)
        .set({ currentJudgementId: null, currentTriageId: null })
        .where(inArray(cityNote.id, ids));
      await db.delete(judgement).where(inArray(judgement.noteId, ids));
      await db.delete(triage).where(inArray(triage.noteId, ids));
      await db.delete(cityNote).where(inArray(cityNote.id, ids));
    }
    await pool.end();
  }

  return { seed, revalidate, cleanup, db, pool };
}
