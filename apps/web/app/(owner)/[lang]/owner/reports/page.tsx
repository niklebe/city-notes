// @feature City Note Reports (city-note-reports)
// @feature Owner Interface Language (owner-interface-language)
// The Owner's Reports page (ADR 0032): open Reports grouped by City Note, the oldest first, with the
// photo, whether it is Hidden, each reason and text (plain text only), and the two decisions.
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { listOpenReports } from '@city-notes/core/reports';
import ui from '@/components/ui/ui.module.css';
import { database } from '@/lib/db';
import { formatDateTime } from '@/lib/i18n';
import { toLocale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import { imgUrl } from '@/lib/img';
import { requireOwnerPage } from '@/lib/owner';
import { ReviewThumb } from '../review/review-thumb';
import { keepHidden, restore } from './actions';
import s from './reports.module.css';

type Props = PageProps<'/[lang]/owner/reports'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: ownerMessages(toLocale((await params).lang)).titles.reports };
}

async function Reports({ params, searchParams }: Props) {
  const locale = await requireOwnerPage((await params).lang);
  const sp = await searchParams;
  const groups = await listOpenReports(database().db);
  const o = ownerMessages(locale);
  const t = o.reports;
  const notice = typeof sp.done === 'string' ? t.done[sp.done] : undefined;
  const error = typeof sp.error === 'string' ? (t.errors[sp.error] ?? sp.error) : undefined;

  return (
    <div className="flow">
      <h1>{t.heading}</h1>
      <p className={s.muted}>{t.lead}</p>
      <p role="status">{notice ?? (error ? t.couldNot(error) : '')}</p>
      {groups.length === 0 && <p className={s.muted}>{t.nothingWaiting}</p>}
      <ul className={s.list} aria-label={t.list}>
        {groups.map((g) => (
          <li
            key={g.noteId}
            className={s.item}
            data-hidden={g.hidden || undefined}
            data-note-id={g.noteId}
          >
            <div className={s.photo}>
              <ReviewThumb src={imgUrl(g.noteId, 320, g.photoVersion)} noPhoto={o.review.noPhoto} />
            </div>
            <div className={s.body}>
              <p className={s.state}>
                {g.hidden ? t.hidden : t.public} · {t.count(g.reports.length)}
              </p>
              <ul className={s.reports}>
                {g.reports.map((r) => (
                  <li key={r.id} className={s.report}>
                    <p className={s.reason}>
                      {t.reasons[r.reason]}{' '}
                      <time dateTime={r.createdAt}>{formatDateTime(locale, r.createdAt)}</time>
                    </p>
                    {/* Plain text only: React escapes it, and nothing in it becomes a link. */}
                    {r.text ? (
                      <p className={s.text}>{r.text}</p>
                    ) : (
                      <p className={s.muted}>{t.noText}</p>
                    )}
                  </li>
                ))}
              </ul>
              <div className={s.actions}>
                <form action={restore.bind(null, locale, g.noteId)}>
                  <button type="submit" className={ui.button}>
                    {t.restore}
                  </button>
                </form>
                <form action={keepHidden.bind(null, locale, g.noteId)}>
                  <button type="submit" className={ui.primary}>
                    {g.hidden ? t.keepHidden : t.hide}
                  </button>
                </form>
                <Link href={`/${locale}/owner/review/${g.noteId}`} prefetch={false}>
                  {t.openReview}
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ReportsPage(props: Props) {
  return (
    <main className="u-container" style={{ paddingBlock: 'var(--space-l)' }}>
      <Suspense fallback={null}>
        <Reports {...props} />
      </Suspense>
    </main>
  );
}
