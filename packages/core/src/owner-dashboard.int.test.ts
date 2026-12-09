// @feature Owner Dashboard (owner-dashboard)
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { cityNote, judgement, suggestion } from './db/schema';
import { eq } from 'drizzle-orm';
import { ownerDashboard } from './owner-dashboard';
import { startMigratedDb } from './testing/postgres';

const timeZone = 'Europe/Athens';
// 15:00 in Athens (UTC+3).
const now = new Date('2026-06-15T12:00:00Z');

let pg: Awaited<ReturnType<typeof startMigratedDb>>;
beforeAll(async () => {
  pg = await startMigratedDb();
});
afterAll(async () => pg?.stop());
beforeEach(async () => {
  await pg.pool.query('truncate city_note, judgement, triage, suggestion cascade');
});

type Status = 'uploaded' | 'analysing' | 'published' | 'needs-review' | 'failed';

async function note(
  opts: {
    status?: Status;
    capturedAt?: string;
    hidden?: boolean;
    category?: string;
    override?: string;
  } = {},
) {
  const id = randomUUID();
  await pg.db.insert(cityNote).values({
    id,
    status: opts.status ?? 'published',
    capturedAt: new Date(opts.capturedAt ?? now),
    hiddenAt: opts.hidden ? now : null,
    location: { x: 23.73, y: 37.98 },
    locationSource: 'device',
    originalExt: 'jpg',
    overrideCategory: opts.override ?? null,
  });
  const [j] = await pg.db
    .insert(judgement)
    .values({
      noteId: id,
      model: 'stub',
      promptVersion: 'l2p1',
      taxonomyVersion: 'tax1',
      category: opts.category ?? 'broken-pavement',
      severity: 'hazard',
      ridiculousness: 'notable',
      caption: { el: 'α', en: 'a' },
      joke: { el: 'β', en: 'b' },
      confidence: 'high',
    })
    .returning();
  await pg.db.update(cityNote).set({ currentJudgementId: j!.id }).where(eq(cityNote.id, id));
}

const read = () => ownerDashboard(pg.db, { now, timeZone });

describe('ownerDashboard', () => {
  it('shows zeroes for an empty database', async () => {
    const d = await read();
    expect(d.notes).toMatchObject({ total: 0, hidden: 0, last7: 0, last30: 0, topCategories: [] });
    expect(Object.values(d.notes.byStatus)).toEqual([0, 0, 0, 0, 0]);
    expect(d.notes.perDay).toHaveLength(30);
    expect(d.notes.perDay.every((x) => x.count === 0)).toBe(true);
    expect(d.notes.perDay[0]!.day).toBe('2026-05-17');
    expect(d.notes.perDay[29]!.day).toBe('2026-06-15');
    expect(d.feedback.pending).toBe(0);
    expect(d.waiting).toEqual({ review: 0, pending: 0 });
  });

  it('counts per Status and hidden', async () => {
    for (let i = 0; i < 4; i++) await note();
    await note({ hidden: true });
    await note({ status: 'needs-review' });
    await note({ status: 'needs-review' });
    await note({ status: 'failed' });
    const d = await read();
    expect(d.notes.total).toBe(8);
    expect(d.notes.hidden).toBe(1);
    expect(d.notes.byStatus).toEqual({
      uploaded: 0,
      analysing: 0,
      published: 5,
      'needs-review': 2,
      failed: 1,
    });
    expect(d.waiting.review).toBe(3);
  });

  it('counts the last 7 and 30 days', async () => {
    for (let i = 0; i < 3; i++) await note();
    await note({ capturedAt: '2026-05-26T12:00:00Z' });
    await note({ capturedAt: '2026-05-01T12:00:00Z' });
    const d = await read();
    expect(d.notes.last7).toBe(3);
    expect(d.notes.last30).toBe(4);
    expect(d.notes.perDay[29]!.count).toBe(3);
  });

  it('buckets days at local midnight', async () => {
    await note({ capturedAt: '2026-06-14T20:59:00Z' }); // 23:59 on the 14th in Athens
    await note({ capturedAt: '2026-06-14T21:00:00Z' }); // 00:00 on the 15th
    const d = await read();
    expect(d.notes.perDay.slice(-2)).toEqual([
      { day: '2026-06-14', count: 1 },
      { day: '2026-06-15', count: 1 },
    ]);
  });

  it('ranks the effective Category of published, not hidden City Notes', async () => {
    await note({ category: 'broken-pavement', override: 'pothole' });
    await note({ category: 'pothole' });
    await note({ category: 'broken-pavement' });
    await note({ category: 'broken-pavement', hidden: true });
    await note({ category: 'broken-pavement', status: 'needs-review' });
    const d = await read();
    expect(d.notes.topCategories).toEqual([
      { category: 'pothole', count: 2 },
      { category: 'broken-pavement', count: 1 },
    ]);
  });

  it('counts pending Suggestions and approved ones by roadmap status', async () => {
    const make = (status: 'pending' | 'approved' | 'rejected', n: number, roadmap = 'open') =>
      pg.db.insert(suggestion).values(
        Array.from({ length: n }, () => ({
          title: 'A suggestion',
          status,
          roadmapStatus: roadmap as 'open' | 'done',
        })),
      );
    await make('pending', 4);
    await make('approved', 4);
    await make('approved', 2, 'done');
    await make('rejected', 1);
    const d = await read();
    expect(d.feedback.pending).toBe(4);
    expect(d.waiting.pending).toBe(4);
    expect(d.feedback.approvedByRoadmap).toEqual({
      open: 4,
      planned: 0,
      'in-progress': 0,
      done: 2,
      declined: 0,
    });
  });
});
