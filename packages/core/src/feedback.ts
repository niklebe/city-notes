// @feature Feedback Board (feedback-board)
// The anonymous, moderated feedback board (ADR 0009, design.md D14): Suggestions submitted behind
// Turnstile and a rate limit, stored as plain text and invisible until the Owner approves them;
// one Vote per browser (voter_id cookie); Owner moderation including merges that count each
// voter once.
import { createHash } from 'node:crypto';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import type { Db } from './db';
import { roadmapStatus, suggestion, suggestionVote } from './db/schema';
import { RULES, type RateLimiter } from './ratelimit';

export const ROADMAP_STATUSES = roadmapStatus.enumValues;
export type RoadmapStatus = (typeof ROADMAP_STATUSES)[number];
export const BOARD_SORTS = ['votes', 'newest'] as const;
export type BoardSort = (typeof BOARD_SORTS)[number];

export const TITLE_MIN = 5;
export const TITLE_MAX = 100;
export const BODY_MAX = 1000;
export const DISPLAY_NAME_MAX = 40;
export const RESPONSE_MAX = 500;

/** Trim and drop control characters (except newlines and tabs in the body); never parse markup. */
// Matching control characters is the point of these two patterns.
// eslint-disable-next-line no-control-regex
const CONTROL_KEEP_LINES = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
// eslint-disable-next-line no-control-regex
const CONTROL_ALL = /[\u0000-\u001F\u007F]/g;

const clean = (s: string, multiline: boolean) =>
  s
    .replace(multiline ? CONTROL_KEEP_LINES : CONTROL_ALL, '')
    .replace(/\r\n?/g, '\n')
    .trim();

const optional = (max: number, multiline = false) =>
  z.preprocess(
    (v) => (typeof v === 'string' ? clean(v, multiline) || null : (v ?? null)),
    z.string().max(max).nullable(),
  );

export const suggestionInputSchema = z.object({
  title: z.preprocess(
    (v) => (typeof v === 'string' ? clean(v, false) : v),
    z.string().min(TITLE_MIN).max(TITLE_MAX),
  ),
  body: optional(BODY_MAX, true),
  displayName: optional(DISPLAY_NAME_MAX),
});
export type SuggestionInput = { title: string; body?: string | null; displayName?: string | null };

// ---- Turnstile ---------------------------------------------------------------------------------

export const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
export type TurnstileVerifier = (token: string, remoteIp: string) => Promise<boolean>;

/** Server-side Turnstile check (docs/vendor/cloudflare/turnstile-...-server-side-validation). */
export function createTurnstileVerifier(
  secret: string,
  fetchImpl: typeof fetch = fetch,
): TurnstileVerifier {
  return async (token, remoteIp) => {
    if (!token || token.length > 2048) return false;
    const form = new URLSearchParams({ secret, response: token });
    if (remoteIp && remoteIp !== 'unknown') form.set('remoteip', remoteIp);
    try {
      const res = await fetchImpl(SITEVERIFY_URL, {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { success?: unknown };
      return data.success === true;
    } catch {
      return false;
    }
  };
}

export function hashIp(ip: string, salt: string): string {
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex');
}

// ---- submission --------------------------------------------------------------------------------

export type SubmitResult =
  | { ok: true; id: string; status: 'pending' }
  | { ok: false; error: 'invalid'; issues: string[] }
  | { ok: false; error: 'turnstile' }
  | { ok: false; error: 'rate-limited'; retryAfterMs: number };

export async function submitSuggestion(
  deps: { db: Db; limiter: RateLimiter; verify: TurnstileVerifier; ipSalt: string },
  input: SuggestionInput & { token: string; ip: string },
): Promise<SubmitResult> {
  const parsed = suggestionInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: 'invalid',
      issues: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
    };
  }
  // A cheap check first so a flood never reaches Turnstile; the event is recorded after it passes.
  const pre = await deps.limiter.check(RULES.suggestionSubmit, input.ip);
  if (!pre.allowed) return { ok: false, error: 'rate-limited', retryAfterMs: pre.retryAfterMs };
  if (!(await deps.verify(input.token, input.ip))) return { ok: false, error: 'turnstile' };
  const rl = await deps.limiter.consume(RULES.suggestionSubmit, input.ip);
  if (!rl.allowed) return { ok: false, error: 'rate-limited', retryAfterMs: rl.retryAfterMs };
  const [row] = await deps.db
    .insert(suggestion)
    .values({ ...parsed.data, ipHash: hashIp(input.ip, deps.ipSalt) })
    .returning({ id: suggestion.id });
  return { ok: true, id: row!.id, status: 'pending' };
}

// ---- votes -------------------------------------------------------------------------------------

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const isUuid = (s: unknown): s is string => typeof s === 'string' && UUID.test(s);

async function voteCount(db: Db, id: string): Promise<number> {
  const [r] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(suggestionVote)
    .where(eq(suggestionVote.suggestionId, id));
  return r?.n ?? 0;
}

export type VoteResult =
  | { ok: true; voted: boolean; votes: number }
  | { ok: false; error: 'not-found' }
  | { ok: false; error: 'rate-limited'; retryAfterMs: number };

/** Upvote (`on`) or remove the upvote. Idempotent per voter: a second upvote changes nothing. */
export async function setVote(
  deps: { db: Db; limiter: RateLimiter },
  input: { suggestionId: string; voterId: string; on: boolean; ip: string },
): Promise<VoteResult> {
  const { db } = deps;
  if (!isUuid(input.suggestionId) || !isUuid(input.voterId))
    return { ok: false, error: 'not-found' };
  const [s] = await db
    .select({ status: suggestion.status })
    .from(suggestion)
    .where(eq(suggestion.id, input.suggestionId));
  if (s?.status !== 'approved') return { ok: false, error: 'not-found' };
  const rl = await deps.limiter.consume(RULES.vote, input.ip);
  if (!rl.allowed) return { ok: false, error: 'rate-limited', retryAfterMs: rl.retryAfterMs };
  if (input.on) {
    await db
      .insert(suggestionVote)
      .values({ suggestionId: input.suggestionId, voterId: input.voterId })
      .onConflictDoNothing();
  } else {
    await db
      .delete(suggestionVote)
      .where(
        and(
          eq(suggestionVote.suggestionId, input.suggestionId),
          eq(suggestionVote.voterId, input.voterId),
        ),
      );
  }
  return { ok: true, voted: input.on, votes: await voteCount(db, input.suggestionId) };
}

/** Which of the approved Suggestions this browser has upvoted. */
export async function votedBy(db: Db, voterId: string): Promise<string[]> {
  if (!isUuid(voterId)) return [];
  const rows = await db
    .select({ id: suggestionVote.suggestionId })
    .from(suggestionVote)
    .innerJoin(suggestion, eq(suggestion.id, suggestionVote.suggestionId))
    .where(and(eq(suggestionVote.voterId, voterId), eq(suggestion.status, 'approved')));
  return rows.map((r) => r.id);
}

// ---- public board ------------------------------------------------------------------------------

const votesSql = sql<number>`(select count(*)::int from ${suggestionVote} v where v.suggestion_id = ${suggestion.id})`;

export type BoardItem = {
  id: string;
  title: string;
  body: string | null;
  displayName: string | null;
  roadmapStatus: RoadmapStatus;
  ownerResponse: string | null;
  createdAt: string;
  votes: number;
};

/** Approved Suggestions only, optionally one roadmap status, by votes (default) or newest. */
export async function listBoard(
  db: Db,
  opts: { status?: RoadmapStatus; sort?: BoardSort } = {},
): Promise<BoardItem[]> {
  const rows = await db
    .select({
      id: suggestion.id,
      title: suggestion.title,
      body: suggestion.body,
      displayName: suggestion.displayName,
      roadmapStatus: suggestion.roadmapStatus,
      ownerResponse: suggestion.ownerResponse,
      createdAt: suggestion.createdAt,
      votes: votesSql,
    })
    .from(suggestion)
    .where(
      and(
        eq(suggestion.status, 'approved'),
        opts.status ? eq(suggestion.roadmapStatus, opts.status) : undefined,
      ),
    )
    .orderBy(
      ...(opts.sort === 'newest'
        ? [desc(suggestion.createdAt)]
        : [desc(votesSql), desc(suggestion.createdAt)]),
    )
    .limit(500);
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

// ---- Owner moderation --------------------------------------------------------------------------

export type ModerationItem = BoardItem & { status: (typeof suggestion.status.enumValues)[number] };

/** Pending first (oldest first, so nothing waits forever), then approved by votes. */
export async function listModeration(db: Db): Promise<ModerationItem[]> {
  const rows = await db
    .select({
      id: suggestion.id,
      title: suggestion.title,
      body: suggestion.body,
      displayName: suggestion.displayName,
      status: suggestion.status,
      roadmapStatus: suggestion.roadmapStatus,
      ownerResponse: suggestion.ownerResponse,
      createdAt: suggestion.createdAt,
      votes: votesSql,
    })
    .from(suggestion)
    .where(inArray(suggestion.status, ['pending', 'approved']))
    .orderBy(
      sql`case when ${suggestion.status} = 'pending' then 0 else 1 end`,
      sql`case when ${suggestion.status} = 'pending' then extract(epoch from ${suggestion.createdAt}) else -(${votesSql}) end`,
    )
    .limit(500);
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

export type ModerationResult = { ok: true } | { ok: false; error: 'not-found' | 'invalid' };

async function setStatus(
  db: Db,
  id: string,
  status: 'approved' | 'rejected',
): Promise<ModerationResult> {
  if (!isUuid(id)) return { ok: false, error: 'not-found' };
  const done = await db
    .update(suggestion)
    .set({ status })
    .where(
      and(eq(suggestion.id, id), inArray(suggestion.status, ['pending', 'approved', 'rejected'])),
    )
    .returning({ id: suggestion.id });
  return done[0] ? { ok: true } : { ok: false, error: 'not-found' };
}

export const approveSuggestion = (db: Db, id: string) => setStatus(db, id, 'approved');
export const rejectSuggestion = (db: Db, id: string) => setStatus(db, id, 'rejected');

/**
 * Merge `fromId` into `intoId`: `fromId` stops being listed and points at `intoId`, and its Votes
 * move over. A voter who upvoted both is counted once (the vote primary key ignores the copy).
 */
export async function mergeSuggestion(
  db: Db,
  fromId: string,
  intoId: string,
): Promise<ModerationResult> {
  if (!isUuid(fromId) || !isUuid(intoId) || fromId === intoId)
    return { ok: false, error: 'invalid' };
  return db.transaction(async (tx) => {
    const rows = await tx
      .select({ id: suggestion.id, status: suggestion.status })
      .from(suggestion)
      .where(inArray(suggestion.id, [fromId, intoId]))
      .for('update');
    const from = rows.find((r) => r.id === fromId);
    const into = rows.find((r) => r.id === intoId);
    if (!from || !into) return { ok: false, error: 'not-found' } as const;
    if (from.status === 'merged' || into.status === 'merged' || into.status === 'rejected')
      return { ok: false, error: 'invalid' } as const;
    await tx.execute(sql`
      insert into suggestion_vote (suggestion_id, voter_id, created_at)
      select ${intoId}::uuid, voter_id, created_at from suggestion_vote where suggestion_id = ${fromId}::uuid
      on conflict do nothing`);
    await tx.delete(suggestionVote).where(eq(suggestionVote.suggestionId, fromId));
    await tx
      .update(suggestion)
      .set({ status: 'merged', mergedInto: intoId })
      .where(eq(suggestion.id, fromId));
    return { ok: true } as const;
  });
}

export async function setRoadmap(
  db: Db,
  id: string,
  input: { roadmapStatus: string; ownerResponse?: string | null },
): Promise<ModerationResult> {
  const parsed = z
    .object({
      roadmapStatus: z.enum(ROADMAP_STATUSES),
      ownerResponse: optional(RESPONSE_MAX, true),
    })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid' };
  if (!isUuid(id)) return { ok: false, error: 'not-found' };
  const done = await db
    .update(suggestion)
    .set(parsed.data)
    .where(and(eq(suggestion.id, id), eq(suggestion.status, 'approved')))
    .returning({ id: suggestion.id });
  return done[0] ? { ok: true } : { ok: false, error: 'not-found' };
}
