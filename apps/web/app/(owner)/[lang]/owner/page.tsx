// @feature Owner Dashboard (owner-dashboard)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature Feedback Board (feedback-board)
// @feature City Note Reports (city-note-reports)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature Public Visual Design (public-visual-design)
// The Owner home: capture, the pages that need attention and the figures of the gallery and the
// feedback board, read live. Server-rendered only.
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ownerDashboard } from '@city-notes/core/owner-dashboard';
import { city } from '@/lib/city';
import { database } from '@/lib/db';
import { intlLocale, messages } from '@/lib/i18n';
import { toLocale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import { requireOwnerPage } from '@/lib/owner';
import { reviewLabels } from './review/labels';
import { TagTip } from '@/components/ui/icon-button';
import s from './dashboard.module.css';

export async function generateMetadata({ params }: PageProps<'/[lang]/owner'>): Promise<Metadata> {
  return { title: ownerMessages(toLocale((await params).lang)).titles.home };
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className={s.tile}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

async function Dashboard({ params }: Pick<PageProps<'/[lang]/owner'>, 'params'>) {
  const locale = await requireOwnerPage((await params).lang);
  const d = await ownerDashboard(database().db, { now: new Date(), timeZone: city.timeZone });
  const owner = ownerMessages(locale);
  const t = owner.dashboard;
  const label = reviewLabels(locale);
  const roadmap = messages(locale).feedback.roadmap;
  const number = new Intl.NumberFormat(intlLocale(locale));
  // The days are already local to the city, so they are formatted as they are.
  const date = new Intl.DateTimeFormat(intlLocale(locale), {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  const day = (iso: string) => date.format(new Date(`${iso}T00:00:00Z`));
  const { perDay } = d.notes;
  const peak = perDay.reduce((a, b) => (b.count > a.count ? b : a));
  const chartText = [
    t.perDaySummary(d.notes.last30),
    peak.count ? t.peakDay(day(peak.day), peak.count) : '',
  ]
    .join(' ')
    .trim();
  const base = `/${locale}/owner`;

  const links = [
    { href: `${base}/review`, text: t.review, waiting: d.waiting.review },
    { href: `${base}/feedback`, text: t.feedback, waiting: d.waiting.pending },
    { href: `${base}/reports`, text: t.reports, waiting: d.waiting.reports },
    { href: `/${locale}`, text: t.wall, waiting: 0 },
    { href: `/${locale}?view=map`, text: t.map, waiting: 0 },
  ];

  return (
    <div className="flow">
      <h1>{t.heading}</h1>
      <Link className={s.capture} href={`${base}/capture`}>
        {t.newNote}
      </Link>
      <nav aria-label={t.heading}>
        <ul className={s.links}>
          {links.map((l) => (
            <li key={l.href}>
              <Link className={s.link} href={l.href} prefetch={false}>
                {l.text}
                {l.waiting > 0 && (
                  <>
                    <TagTip value={t.waiting(l.waiting)}>
                      <span className={s.badge} aria-hidden="true">
                        {number.format(l.waiting)}
                      </span>
                    </TagTip>
                    <span className="visually-hidden">, {t.waiting(l.waiting)}</span>
                  </>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="flow" aria-labelledby="dashboard-notes">
        <h2 id="dashboard-notes">{t.notes}</h2>
        <dl className={s.tiles}>
          <Stat label={t.total} value={number.format(d.notes.total)} />
          <Stat label={t.last7} value={number.format(d.notes.last7)} />
          <Stat label={t.last30} value={number.format(d.notes.last30)} />
          {Object.entries(d.notes.byStatus).map(([status, n]) => (
            <Stat key={status} label={label.status(status)} value={number.format(n)} />
          ))}
          <Stat label={t.hidden} value={number.format(d.notes.hidden)} />
        </dl>

        <h3>{t.perDay}</h3>
        <figure className={s.chart}>
          <div className={s.bars} role="img" aria-label={chartText}>
            {perDay.map((x) => (
              <span
                key={x.day}
                className={s.bar}
                style={{ blockSize: `${peak.count ? (x.count / peak.count) * 100 : 0}%` }}
                title={`${day(x.day)}: ${number.format(x.count)}`}
              />
            ))}
          </div>
          <figcaption className={s.axis}>
            <span>{day(perDay[0]!.day)}</span>
            <span>{day(perDay.at(-1)!.day)}</span>
          </figcaption>
        </figure>

        <h3>{t.topCategories}</h3>
        {d.notes.topCategories.length === 0 ? (
          <p className={s.empty}>{t.noCategories}</p>
        ) : (
          <ol className={s.rows}>
            {d.notes.topCategories.map((c) => (
              <li key={c.category}>
                <span>{label.category(c.category)}</span>
                <span>{number.format(c.count)}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="flow" aria-labelledby="dashboard-suggestions">
        <h2 id="dashboard-suggestions">{t.suggestions}</h2>
        <dl className={s.tiles}>
          <Stat label={t.pending} value={number.format(d.feedback.pending)} />
        </dl>
        <h3>{t.approved}</h3>
        <ul className={s.rows}>
          {Object.entries(d.feedback.approvedByRoadmap).map(([status, n]) => (
            <li key={status}>
              <span>{roadmap[status as keyof typeof roadmap]}</span>
              <span>{number.format(n)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flow" aria-labelledby="dashboard-reports">
        <h2 id="dashboard-reports">{t.reported}</h2>
        <dl className={s.tiles}>
          <Stat label={t.reportedNotes} value={number.format(d.reports.notes)} />
          <Stat label={t.reportedHidden} value={number.format(d.reports.hidden)} />
        </dl>
      </section>
    </div>
  );
}

export default function OwnerPage({ params }: PageProps<'/[lang]/owner'>) {
  return (
    <main className={`u-container ${s.page}`}>
      <Suspense fallback={null}>
        <Dashboard params={params} />
      </Suspense>
    </main>
  );
}
