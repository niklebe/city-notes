// @feature City Note Analysis (city-note-analysis)
// Owner review queue: City Notes in needs-review, failed, or published with low confidence.
import Link from 'next/link';
import { Suspense } from 'react';
import {
  countReviewQueue,
  listReviewQueue,
  REVIEW_FILTERS,
  type ReviewFilter,
} from '@ra/core/owner-review';
import { database } from '@/lib/db';
import { requireOwnerPage } from '@/lib/owner';
import { FILTER_LABELS, humanise, reasonLabel } from './labels';
import s from './review.module.css';

export const metadata = { title: 'Review · Rediculous Athens', robots: 'noindex' };

const isFilter = (f: unknown): f is ReviewFilter =>
  typeof f === 'string' && (REVIEW_FILTERS as readonly string[]).includes(f);

async function Queue({
  searchParams,
}: {
  searchParams: PageProps<'/owner/review'>['searchParams'];
}) {
  await requireOwnerPage();
  const sp = await searchParams;
  const filter: ReviewFilter = isFilter(sp.filter) ? sp.filter : 'needs-review';
  const { db } = database();
  const [items, counts] = await Promise.all([listReviewQueue(db, filter), countReviewQueue(db)]);

  return (
    <div className="flow">
      <div className={s.header}>
        <h1>Review</h1>
        <Link className={s.back} href="/owner/capture">
          Capture
        </Link>
      </div>
      <nav className={s.tabs} aria-label="Review filters">
        {REVIEW_FILTERS.map((f) => (
          <Link
            key={f}
            className={s.tab}
            href={`/owner/review?filter=${f}`}
            aria-current={f === filter ? 'page' : undefined}
          >
            {FILTER_LABELS[f]}
            <span className={s.count}>{counts[f]}</span>
          </Link>
        ))}
      </nav>
      {items.length === 0 ? (
        <p className={s.empty}>Nothing here.</p>
      ) : (
        <ul className={s.list} aria-label={FILTER_LABELS[filter]}>
          {items.map((n) => {
            const category = n.override.category ?? n.generated.category;
            const caption = n.override.captionEn ?? n.generated.captionEn ?? n.remark ?? '';
            return (
              <li key={n.id}>
                <Link className={s.card} href={`/owner/review/${n.id}`} data-note-id={n.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- immutable /img route, already sized */}
                  <img className={s.thumb} src={`/img/${n.id}/320.webp`} alt="" loading="lazy" />
                  <span className={s.cardBody}>
                    <span className={`${s.chip} ${n.status === 'failed' ? s.chipDanger : ''}`}>
                      {n.status === 'published'
                        ? `Confidence ${n.generated.confidence ?? '—'}`
                        : reasonLabel(n.reviewReason)}
                    </span>
                    <strong>{humanise(category)}</strong>
                    <span className={s.caption}>{caption}</span>
                    {n.hiddenAt && <span className={s.chip}>Hidden</span>}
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

export default function ReviewPage(props: PageProps<'/owner/review'>) {
  return (
    <main className={`u-container ${s.page}`}>
      <Suspense fallback={null}>
        <Queue searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
