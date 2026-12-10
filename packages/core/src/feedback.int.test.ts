// @feature Feedback Board (feedback-board)
// Feedback board against real Postgres and Redis containers.
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { suggestion } from './db/schema';
import {
  approveSuggestion,
  listBoard,
  rejectSuggestion,
  setRoadmap,
  setVote,
  submitSuggestion,
  votedBy,
  type TurnstileVerifier,
} from './feedback';
import { createRateLimiter, type RateLimiter } from './ratelimit';
import { startMigratedDb } from './testing/postgres';
import { startRedis } from './testing/redis';

let pg: Awaited<ReturnType<typeof startMigratedDb>>;
let rd: Awaited<ReturnType<typeof startRedis>>;
let limiter: RateLimiter;
const pass: TurnstileVerifier = async () => true;
const fail: TurnstileVerifier = async () => false;

beforeAll(async () => {
  [pg, rd] = await Promise.all([startMigratedDb(), startRedis()]);
  limiter = createRateLimiter(rd.redis);
});
afterAll(async () => {
  await pg?.stop();
  await rd?.stop();
});
beforeEach(async () => {
  await rd.redis.flushall();
});

let ipSeq = 0;
const freshIp = () => `10.0.0.${++ipSeq}`;
const deps = (verify = pass) => ({ db: pg.db, limiter, verify, ipSalt: 'salt-for-tests' });

async function approved(title = 'Show a heat map') {
  const r = await submitSuggestion(deps(), { title, token: 't', ip: freshIp() });
  if (!r.ok) throw new Error(r.error);
  await approveSuggestion(pg.db, r.id);
  return r.id;
}
const vote = (suggestionId: string, voterId: string, on = true) =>
  setVote({ db: pg.db, limiter }, { suggestionId, voterId, on, ip: freshIp() });

describe('submitting a Suggestion', () => {
  it('stores a valid submission as pending, trimmed, with only a hashed IP', async () => {
    const r = await submitSuggestion(deps(), {
      title: '  Add a dark mode  ',
      body: 'Line one\r\nLine two <b>bold?</b>',
      displayName: ' Eleni ',
      token: 'ok',
      ip: '203.0.113.9',
    });
    expect(r).toMatchObject({ ok: true, status: 'pending' });
    const [row] = await pg.db
      .select()
      .from(suggestion)
      .where(eq(suggestion.id, (r as { id: string }).id));
    expect(row).toMatchObject({
      title: 'Add a dark mode',
      body: 'Line one\nLine two <b>bold?</b>',
      displayName: 'Eleni',
      status: 'pending',
    });
    expect(row!.ipHash).toMatch(/^[0-9a-f]{64}$/);
    expect(row!.ipHash).not.toContain('203.0.113.9');
  });

  it('rejects a failed Turnstile check and stores nothing', async () => {
    const before = (await pg.pool.query('select count(*)::int n from suggestion')).rows[0].n;
    const r = await submitSuggestion(deps(fail), {
      title: 'A bot wrote this',
      token: 'x',
      ip: freshIp(),
    });
    expect(r).toEqual({ ok: false, error: 'turnstile' });
    expect((await pg.pool.query('select count(*)::int n from suggestion')).rows[0].n).toBe(before);
  });
});

describe('votes', () => {
  it('counts a double upvote once, and removing it decrements', async () => {
    const id = await approved();
    const voter = randomUUID();
    expect(await vote(id, voter)).toEqual({ ok: true, voted: true, votes: 1 });
    expect(await vote(id, voter)).toEqual({ ok: true, voted: true, votes: 1 });
    expect(await vote(id, randomUUID())).toMatchObject({ votes: 2 });
    expect(await votedBy(pg.db, voter)).toContain(id);
    expect(await vote(id, voter, false)).toEqual({ ok: true, voted: false, votes: 1 });
    expect(await votedBy(pg.db, voter)).not.toContain(id);
  });
});

describe('public board', () => {
  it('lists only approved Suggestions, filters by roadmap status, sorts by votes or newest', async () => {
    const pending = await submitSuggestion(deps(), {
      title: 'Never approved',
      token: 't',
      ip: freshIp(),
    });
    const rejectedRes = await submitSuggestion(deps(), {
      title: 'Rejected idea',
      token: 't',
      ip: freshIp(),
    });
    await rejectSuggestion(pg.db, (rejectedRes as { id: string }).id);
    const a = await approved('Planned with few votes');
    const b = await approved('Planned with many votes');
    const c = await approved('Open idea');
    await setRoadmap(pg.db, a, { roadmapStatus: 'planned' });
    await setRoadmap(pg.db, b, { roadmapStatus: 'planned', ownerResponse: 'Coming in spring.' });
    for (let i = 0; i < 3; i++) await vote(b, randomUUID());
    await vote(a, randomUUID());

    const all = await listBoard(pg.db);
    const ids = all.map((s) => s.id);
    expect(ids).not.toContain((pending as { id: string }).id);
    expect(ids).not.toContain((rejectedRes as { id: string }).id);
    expect(ids).toEqual(expect.arrayContaining([a, b, c]));

    const planned = await listBoard(pg.db, { status: 'planned' });
    expect(planned.map((s) => s.id)).toEqual([b, a]);
    expect(planned[0]).toMatchObject({ votes: 3, ownerResponse: 'Coming in spring.' });

    const newest = await listBoard(pg.db, { status: 'planned', sort: 'newest' });
    expect(newest.map((s) => s.id)).toEqual([b, a]); // b was created after a
  });
});
