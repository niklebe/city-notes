// @feature Owner Dashboard (owner-dashboard)
// @feature City Configuration (city-configuration)
// @feature City Note Reports (city-note-reports)
// The figures of the Owner home, aggregated in SQL and read live. The effective Category comes
// from the `public_city_note` view (as in browse/queries.ts), which also keeps only published,
// not hidden City Notes. Days are calendar days in the City Entry's `timeZone`, which the caller
// passes in.
import { desc, isNotNull, sql } from 'drizzle-orm';
import type { Db } from './db';
import { countReported } from './reports';
import { cityNote, cityNoteStatus, publicCityNote, roadmapStatus, suggestion } from './db/schema';

export const DASHBOARD_DAYS = 30;
export const DASHBOARD_TOP_CATEGORIES = 5;

type Status = (typeof cityNoteStatus.enumValues)[number];
type Roadmap = (typeof roadmapStatus.enumValues)[number];

const zeroes = <K extends string>(keys: readonly K[]) =>
  Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>;

export type OwnerDashboard = {
  notes: {
    total: number;
    hidden: number;
    byStatus: Record<Status, number>;
    /** Captured today and on the 6 days before. */
    last7: number;
    last30: number;
    /** Oldest first, today last; `day` is YYYY-MM-DD in the city's time zone. */
    perDay: { day: string; count: number }[];
    topCategories: { category: string; count: number }[];
  };
  feedback: { pending: number; approvedByRoadmap: Record<Roadmap, number> };
  /** City Notes with open Reports, and how many of them are Hidden. */
  reports: { notes: number; hidden: number };
  waiting: { review: number; pending: number; reports: number };
};

export async function ownerDashboard(
  db: Db,
  { now, timeZone }: { now: Date; timeZone: string },
): Promise<OwnerDashboard> {
  const count = sql<number>`count(*)::int`;
  const [statuses, days, categories, suggestions, reports] = await Promise.all([
    db
      .select({
        status: cityNote.status,
        n: count,
        hidden: sql<number>`count(${cityNote.hiddenAt})::int`,
      })
      .from(cityNote)
      .groupBy(cityNote.status),
    db.execute<{ day: string; count: number }>(sql`
      select to_char(d.day, 'YYYY-MM-DD') as day, count(n.id)::int as count
      from (
        select generate_series(t.today - ${sql.raw(String(DASHBOARD_DAYS - 1))}, t.today, interval '1 day')::date as day
        from (select (${now.toISOString()}::timestamptz at time zone ${timeZone})::date as today) t
      ) d
      left join ${cityNote} n
        on n.captured_at >= d.day::timestamp at time zone ${timeZone}
        and n.captured_at < (d.day + 1)::timestamp at time zone ${timeZone}
      group by d.day
      order by d.day
    `),
    db
      .select({ category: publicCityNote.category, n: count })
      .from(publicCityNote)
      .where(isNotNull(publicCityNote.category))
      .groupBy(publicCityNote.category)
      .orderBy(desc(count), publicCityNote.category)
      .limit(DASHBOARD_TOP_CATEGORIES),
    db
      .select({ status: suggestion.status, roadmap: suggestion.roadmapStatus, n: count })
      .from(suggestion)
      .groupBy(suggestion.status, suggestion.roadmapStatus),
    countReported(db),
  ]);

  const byStatus = zeroes(cityNoteStatus.enumValues);
  let hidden = 0;
  for (const row of statuses) {
    byStatus[row.status] = row.n;
    hidden += row.hidden;
  }
  const approvedByRoadmap = zeroes(roadmapStatus.enumValues);
  let pending = 0;
  for (const row of suggestions) {
    if (row.status === 'pending') pending += row.n;
    if (row.status === 'approved') approvedByRoadmap[row.roadmap] += row.n;
  }
  const perDay = days.rows;
  const sum = (of: typeof perDay) => of.reduce((n, d) => n + d.count, 0);

  return {
    notes: {
      total: Object.values(byStatus).reduce((a, b) => a + b, 0),
      hidden,
      byStatus,
      last7: sum(perDay.slice(-7)),
      last30: sum(perDay),
      perDay,
      topCategories: categories.map((c) => ({ category: c.category!, count: c.n })),
    },
    feedback: { pending, approvedByRoadmap },
    reports,
    waiting: {
      review: byStatus['needs-review'] + byStatus.failed,
      pending,
      reports: reports.notes,
    },
  };
}
