// @feature City Note Analysis (city-note-analysis)
// @feature Owner Interface Language (owner-interface-language)
// Owner review queue: City Notes in needs-review, failed, or published with low confidence.
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import {
  countReviewQueue,
  listReviewQueue,
  REVIEW_FILTERS,
  type ReviewFilter,
} from '@city-notes/core/owner-review';
import { database } from '@/lib/db';
import { pick } from '@/lib/i18n';
import { toLocale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import { requireOwnerPage } from '@/lib/owner';
import { reviewLabels } from './labels';
import s from './review.module.css';

type Props = PageProps<'/[lang]/owner/review'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: ownerMessages(toLocale((await params).lang)).titles.review };
}

const isFilter = (f: unknown): f is ReviewFilter =>
  typeof f === 'string' && (REVIEW_FILTERS as readonly string[]).includes(f);

async function Queue({ params, searchParams }: Props) {
  const locale = await requireOwnerPage((await params).lang);
  const sp = await searchParams;
  const filter: ReviewFilter = isFilter(sp.filter) ? sp.filter : 'needs-review';
  const { db } = database();
  const [items, counts] = await Promise.all([listReviewQueue(db, filter), countReviewQueue(db)]);
  const t = ownerMessages(locale).review;
  const label = reviewLabels(locale);
  const base = `/${locale}/owner`;

  return (
    <div className="flow">
      <div className={s.header}>
        <h1>{t.heading}</h1>
        <Link className={s.back} href={`${base}/capture`}>
          {t.toCapture}
        </Link>
      </div>
      <nav className={s.tabs} aria-label={t.filtersLabel}>
        {REVIEW_FILTERS.map((f) => (
          <Link
            key={f}
            className={s.tab}
            href={`${base}/review?filter=${f}`}
            aria-current={f === filter ? 'page' : undefined}
          >
            {t.filters[f]}
            <span className={s.count}>{counts[f]}</span>
          </Link>
        ))}
      </nav>
      {items.length === 0 ? (
        <p className={s.empty}>{t.empty}</p>
      ) : (
        <ul className={s.list} aria-label={t.filters[filter]}>
          {items.map((n) => {
            const category = n.override.category ?? n.generated.category;
            const caption =
              pick(locale, {
                el: n.override.captionEl ?? n.generated.captionEl,
                en: n.override.captionEn ?? n.generated.captionEn,
              }) ||
              (n.remark ?? '');
            return (
              <li key={n.id}>
                <Link className={s.card} href={`${base}/review/${n.id}`} data-note-id={n.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- immutable /img route, already sized */}
                  <img className={s.thumb} src={`/img/${n.id}/320.webp`} alt="" loading="lazy" />
                  <span className={s.cardBody}>
                    <span className={`${s.chip} ${n.status === 'failed' ? s.chipDanger : ''}`}>
                      {n.status === 'published'
                        ? t.confidenceChip(label.confidence(n.generated.confidence))
                        : label.reason(n.reviewReason)}
                    </span>
                    <strong>{label.category(category)}</strong>
                    <span className={s.caption}>{caption}</span>
                    {n.hiddenAt && <span className={s.chip}>{t.hidden}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function ReviewPage(props: Props) {
  return (
    <main className={`u-container ${s.page}`}>
      <Suspense fallback={null}>
        <Queue {...props} />
      </Suspense>
    </main>
  );
}
