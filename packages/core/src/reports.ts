// @feature City Note Reports (city-note-reports)
// Viewer Reports on public City Notes (ADR 0032): one reason and an optional text, behind
// Turnstile and a per-IP rate limit. The first accepted Report hides the City Note through the
// ordinary Hidden flag, unless the Owner restored it before or the day's site-wide cap is reached.
// The Owner then restores the City Note (Reports dismissed) or keeps it hidden (Reports upheld).
import { and, asc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import type { Db } from './db';
import { cityNote, cityNoteReport, reportReason } from './db/schema';
import { clean, hashIp, isUuid, type TurnstileVerifier } from './feedback';
import { RULES, type RateLimiter } from './ratelimit';

export const REPORT_REASONS = reportReason.enumValues;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_TEXT_MAX = 500;
/** At most this many City Notes a day (city time zone), site-wide, are hidden by Reports. */
export const REPORT_DAILY_HIDE_CAP = 10;

export const reportInputSchema = z
  .object({
    reason: z.enum(REPORT_REASONS),
    text: z.preprocess(
      (v) => (typeof v === 'string' ? clean(v, true) || null : (v ?? null)),
      z.string().max(REPORT_TEXT_MAX).nullable(),
    ),
  })
  .refine((r) => r.reason !== 'other' || r.text !== null, {
    path: ['text'],
    message: 'required for other',
  });
export type ReportInput = { reason: string; text?: string | null };

/**
 * The one rule (design D2): a Report hides its City Note unless the Owner restored that City Note
 * after an earlier Report, or the day's cap of City Notes hidden by Reports is reached.
 */
export function shouldHide(s: {
  restored: boolean;
  hiddenByReportsToday: number;
  cap?: number;
}): boolean {
  return !s.restored && s.hiddenByReportsToday < (s.cap ?? REPORT_DAILY_HIDE_CAP);
}

export type ReportResult =
  | { ok: true; hidden: boolean }
  | { ok: false; error: 'invalid'; issues: string[] }
  | { ok: false; error: 'not-found' }
  | { ok: false; error: 'turnstile' }
  | { ok: false; error: 'rate-limited'; retryAfterMs: number };

export async function submitReport(
  deps: {
    db: Db;
    limiter: RateLimiter;
    verify: TurnstileVerifier;
    ipSalt: string;
    timeZone: string;
    now?: Date;
  },
  input: ReportInput & { noteId: string; token: string; ip: string },
): Promise<ReportResult> {
  if (!isUuid(input.noteId)) return { ok: false, error: 'not-found' };
  const parsed = reportInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: 'invalid',
      issues: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
    };
  }
  // Same order as a Suggestion: a cheap check first so a flood never reaches Turnstile.
  const pre = await deps.limiter.check(RULES.reportSubmit, input.ip);
  if (!pre.allowed) return { ok: false, error: 'rate-limited', retryAfterMs: pre.retryAfterMs };
  if (!(await deps.verify(input.token, input.ip))) return { ok: false, error: 'turnstile' };
  const rl = await deps.limiter.consume(RULES.reportSubmit, input.ip);
  if (!rl.allowed) return { ok: false, error: 'rate-limited', retryAfterMs: rl.retryAfterMs };

  const now = (deps.now ?? new Date()).toISOString();
  return deps.db.transaction(async (tx) => {
    // One Report at a time decides, so two cannot both take the cap's last slot.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('city-note-report-hide'))`);
    const [note] = await tx
      .select({
        status: cityNote.status,
        hiddenAt: cityNote.hiddenAt,
        cleared: cityNote.reportsClearedAt,
      })
      .from(cityNote)
      .where(eq(cityNote.id, input.noteId))
      .for('update');
    if (!note || note.status !== 'published' || note.hiddenAt)
      return { ok: false, error: 'not-found' } as const;
    const [today] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(cityNoteReport)
      .where(
        and(
          eq(cityNoteReport.hidNote, true),
          sql`${cityNoteReport.createdAt} >= ((${now}::timestamptz at time zone ${deps.timeZone})::date)::timestamp at time zone ${deps.timeZone}`,
        ),
      );
    const hide = shouldHide({
      restored: note.cleared !== null,
      hiddenByReportsToday: today?.n ?? 0,
    });
    await tx.insert(cityNoteReport).values({
      noteId: input.noteId,
      reason: parsed.data.reason,
      text: parsed.data.text,
      hidNote: hide,
      ipHash: hashIp(input.ip, deps.ipSalt),
    });
    if (hide)
      await tx
        .update(cityNote)
        .set({ hiddenAt: sql`now()` })
        .where(eq(cityNote.id, input.noteId));
    return { ok: true, hidden: hide } as const;
  });
}

// ---- Owner -------------------------------------------------------------------------------------

export type OpenReport = {
  id: string;
  reason: ReportReason;
  text: string | null;
  createdAt: string;
};
export type ReportedNote = {
  noteId: string;
  hidden: boolean;
  photoVersion: number;
  reports: OpenReport[];
};

/** Open Reports grouped by City Note; the City Note with the oldest open Report first. */
export async function listOpenReports(db: Db): Promise<ReportedNote[]> {
  const rows = await db
    .select({
      id: cityNoteReport.id,
      noteId: cityNoteReport.noteId,
      reason: cityNoteReport.reason,
      text: cityNoteReport.text,
      createdAt: cityNoteReport.createdAt,
      hiddenAt: cityNote.hiddenAt,
      photoVersion: cityNote.photoVersion,
    })
    .from(cityNoteReport)
    .innerJoin(cityNote, eq(cityNote.id, cityNoteReport.noteId))
    .where(eq(cityNoteReport.status, 'open'))
    .orderBy(asc(cityNoteReport.createdAt))
    .limit(500);
  const groups = new Map<string, ReportedNote>();
  for (const r of rows) {
    let g = groups.get(r.noteId);
    if (!g) {
      g = {
        noteId: r.noteId,
        hidden: r.hiddenAt !== null,
        photoVersion: r.photoVersion,
        reports: [],
      };
      groups.set(r.noteId, g);
    }
    g.reports.push({
      id: r.id,
      reason: r.reason,
      text: r.text,
      createdAt: r.createdAt.toISOString(),
    });
  }
  return [...groups.values()];
}

/** The open Reports of one City Note, oldest first (for its review item). */
export async function openReportsFor(db: Db, noteId: string): Promise<OpenReport[]> {
  if (!isUuid(noteId)) return [];
  const rows = await db
    .select({
      id: cityNoteReport.id,
      reason: cityNoteReport.reason,
      text: cityNoteReport.text,
      createdAt: cityNoteReport.createdAt,
    })
    .from(cityNoteReport)
    .where(and(eq(cityNoteReport.noteId, noteId), eq(cityNoteReport.status, 'open')))
    .orderBy(asc(cityNoteReport.createdAt));
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

export type ReportDecision = { ok: true } | { ok: false; error: 'not-found' };

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

async function closeOpen(tx: Tx | Db, noteId: string, status: 'dismissed' | 'upheld') {
  await tx
    .update(cityNoteReport)
    .set({ status, resolvedAt: sql`now()` })
    .where(and(eq(cityNoteReport.noteId, noteId), eq(cityNoteReport.status, 'open')));
}

/** Restore: unhide, dismiss the open Reports, and never let a Report hide this City Note again. */
export async function restoreReported(db: Db, noteId: string): Promise<ReportDecision> {
  if (!isUuid(noteId)) return { ok: false, error: 'not-found' };
  return db.transaction(async (tx) => {
    const done = await tx
      .update(cityNote)
      .set({ hiddenAt: null, reportsClearedAt: sql`now()` })
      .where(eq(cityNote.id, noteId))
      .returning({ id: cityNote.id });
    if (!done[0]) return { ok: false, error: 'not-found' } as const;
    await closeOpen(tx, noteId, 'dismissed');
    return { ok: true } as const;
  });
}

/** Keep hidden: uphold the open Reports; the City Note is Hidden afterwards. */
export async function upholdReports(db: Db, noteId: string): Promise<ReportDecision> {
  if (!isUuid(noteId)) return { ok: false, error: 'not-found' };
  return db.transaction(async (tx) => {
    const done = await tx
      .update(cityNote)
      .set({ hiddenAt: sql`coalesce(${cityNote.hiddenAt}, now())` })
      .where(eq(cityNote.id, noteId))
      .returning({ id: cityNote.id });
    if (!done[0]) return { ok: false, error: 'not-found' } as const;
    await closeOpen(tx, noteId, 'upheld');
    return { ok: true } as const;
  });
}

/** Whether a City Note has any open Report (unhiding it then counts as Restore). */
export async function hasOpenReports(db: Db | Tx, noteId: string): Promise<boolean> {
  const [r] = await db
    .select({ id: cityNoteReport.id })
    .from(cityNoteReport)
    .where(and(eq(cityNoteReport.noteId, noteId), eq(cityNoteReport.status, 'open')))
    .limit(1);
  return Boolean(r);
}

/** For the dashboard: City Notes with open Reports, and how many of them are Hidden. */
export async function countReported(db: Db): Promise<{ notes: number; hidden: number }> {
  const [r] = await db
    .select({
      notes: sql<number>`count(distinct ${cityNoteReport.noteId})::int`,
      hidden: sql<number>`count(distinct ${cityNoteReport.noteId}) filter (where ${cityNote.hiddenAt} is not null)::int`,
    })
    .from(cityNoteReport)
    .innerJoin(cityNote, eq(cityNote.id, cityNoteReport.noteId))
    .where(eq(cityNoteReport.status, 'open'));
  return { notes: r?.notes ?? 0, hidden: r?.hidden ?? 0 };
}
