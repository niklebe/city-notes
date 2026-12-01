// @feature Feedback Board (feedback-board)
// Feedback board against real Postgres and Redis containers.
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { suggestion } from './db/schema';
import {
  approveSuggestion,
  createTurnstileVerifier,
  listBoard,
  listModeration,
  mergeSuggestion,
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
const votesOf = async (id: string) => (await listModeration(pg.db)).find((s) => s.id === id)?.votes;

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

  it('validates lengths', async () => {
    const ip = freshIp();
    for (const bad of [
      { title: 'abcd' },
      { title: 'x'.repeat(101) },
      { title: 'Valid title', body: 'b'.repeat(1001) },
      { title: 'Valid title', displayName: 'n'.repeat(41) },
    ]) {
      expect(await submitSuggestion(deps(), { ...bad, token: 't', ip })).toMatchObject({
        ok: false,
        error: 'invalid',
      });
    }
  });

  it('refuses a fourth submission from one client within an hour', async () => {
    const ip = freshIp();
    for (let i = 0; i < 3; i++)
      expect(
        await submitSuggestion(deps(), { title: `Idea number ${i}`, token: 't', ip }),
      ).toMatchObject({ ok: true });
    expect(
      await submitSuggestion(deps(), { title: 'Idea number 4', token: 't', ip }),
    ).toMatchObject({
      ok: false,
      error: 'rate-limited',
    });
    // Another client is unaffected.
    expect(
      await submitSuggestion(deps(), { title: 'Someone else', token: 't', ip: freshIp() }),
    ).toMatchObject({
      ok: true,
    });
  });
});

describe('Turnstile verifier', () => {
  it('posts the secret, token and IP to siteverify and reads success', async () => {
    const calls: { url: string; body: string }[] = [];
    const fakeFetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, body: String(init.body) });
      return Response.json({ success: String(init.body).includes('response=good') });
    }) as unknown as typeof fetch;
    const verify = createTurnstileVerifier('sekret', fakeFetch);
    expect(await verify('good', '198.51.100.7')).toBe(true);
    expect(await verify('bad', '198.51.100.7')).toBe(false);
    expect(await verify('', '198.51.100.7')).toBe(false);
    expect(calls[0]!.url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify');
    expect(new URLSearchParams(calls[0]!.body).get('remoteip')).toBe('198.51.100.7');
    const broken = createTurnstileVerifier('s', (async () => {
      throw new Error('network');
    }) as unknown as typeof fetch);
    expect(await broken('good', 'x')).toBe(false);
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

  it('only accepts votes on approved Suggestions', async () => {
    const r = await submitSuggestion(deps(), { title: 'Still pending', token: 't', ip: freshIp() });
    expect(await vote((r as { id: string }).id, randomUUID())).toEqual({
      ok: false,
      error: 'not-found',
    });
  });

  it('limits votes to 60 per client per hour', async () => {
    const id = await approved();
    const ip = freshIp();
    for (let i = 0; i < 60; i++)
      await setVote(
        { db: pg.db, limiter },
        { suggestionId: id, voterId: randomUUID(), on: true, ip },
      );
    expect(
      await setVote(
        { db: pg.db, limiter },
        { suggestionId: id, voterId: randomUUID(), on: true, ip },
      ),
    ).toMatchObject({ ok: false, error: 'rate-limited' });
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

describe('Owner moderation', () => {
  it('lists pending Suggestions for moderation, not on the board', async () => {
    const r = await submitSuggestion(deps(), {
      title: 'Waiting for review',
      token: 't',
      ip: freshIp(),
    });
    const id = (r as { id: string }).id;
    expect((await listModeration(pg.db)).find((s) => s.id === id)?.status).toBe('pending');
    expect((await listBoard(pg.db)).map((s) => s.id)).not.toContain(id);
    await approveSuggestion(pg.db, id);
    expect((await listBoard(pg.db)).map((s) => s.id)).toContain(id);
  });

  it('merges B into A, adding votes and counting an overlapping voter once', async () => {
    const a = await approved('Map clusters by colour');
    const b = await approved('Colour the map clusters');
    const both = randomUUID();
    await vote(a, both);
    await vote(a, randomUUID());
    await vote(b, both);
    await vote(b, randomUUID());
    await vote(b, randomUUID());
    expect(await mergeSuggestion(pg.db, b, a)).toEqual({ ok: true });

    // 2 voters on A + 3 on B, one in both: 4 distinct voters.
    expect(await votesOf(a)).toBe(4);
    const board = await listBoard(pg.db);
    expect(board.map((s) => s.id)).not.toContain(b);
    expect(board.find((s) => s.id === a)?.votes).toBe(4);
    const [row] = await pg.db.select().from(suggestion).where(eq(suggestion.id, b));
    expect(row).toMatchObject({ status: 'merged', mergedInto: a });
    expect(await mergeSuggestion(pg.db, a, a)).toEqual({ ok: false, error: 'invalid' });
    expect(await mergeSuggestion(pg.db, a, b)).toEqual({ ok: false, error: 'invalid' });
  });

  it('sets roadmap status and a response only with valid values', async () => {
    const id = await approved();
    expect(
      await setRoadmap(pg.db, id, { roadmapStatus: 'declined', ownerResponse: 'Out of scope.' }),
    ).toEqual({
      ok: true,
    });
    expect(await setRoadmap(pg.db, id, { roadmapStatus: 'someday' })).toEqual({
      ok: false,
      error: 'invalid',
    });
    expect(
      await setRoadmap(pg.db, id, { roadmapStatus: 'open', ownerResponse: 'r'.repeat(501) }),
    ).toEqual({
      ok: false,
      error: 'invalid',
    });
    const item = (await listBoard(pg.db, { status: 'declined' })).find((s) => s.id === id);
    expect(item?.ownerResponse).toBe('Out of scope.');
  });
});
