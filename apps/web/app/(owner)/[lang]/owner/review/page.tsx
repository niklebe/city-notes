// @feature City Note Analysis (city-note-analysis)
// @feature Owner Interface Language (owner-interface-language)
// @feature Owner Dashboard (owner-dashboard)
// @feature Public Visual Design (public-visual-design)
// Owner review queue: City Notes in needs-review, failed, or published with low confidence.
import { CircleHelp, EyeOff, Inbox, TriangleAlert, type LucideIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { shownCaption } from '@/lib/caption';
import { Suspense } from 'react';
import {
  countReviewQueue,
  listReviewQueue,
  REVIEW_FILTERS,
  type ReviewFilter,
} from '@city-notes/core/owner-review';
import { imgUrl } from '@/lib/img';
import { database } from '@/lib/db';
import { toLocale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import { requireOwnerPage } from '@/lib/owner';
import { reviewLabels } from './labels';
import s from './review.module.css';
import { ReviewThumb } from './review-thumb';
import { TagTip } from '@/components/ui/icon-button';

type Props = PageProps<'/[lang]/owner/review'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: ownerMessages(toLocale((await params).lang)).titles.review };
}

const FILTER_ICONS: Record<ReviewFilter, LucideIcon> = {
  'needs-review': Inbox,
  failed: TriangleAlert,
  'low-confidence': CircleHelp,
  'faces-or-plates': EyeOff,
};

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
      <h1>{t.heading}</h1>
      <nav className={s.tabs} aria-label={t.filtersLabel}>
        {REVIEW_FILTERS.map((f) => {
          const Icon = FILTER_ICONS[f];
          return (
            <Link
              key={f}
              className={s.tab}
              href={`${base}/review?filter=${f}`}
              aria-current={f === filter ? 'page' : undefined}
            >
              <span className={s.tabTop}>
                <Icon size={18} aria-hidden strokeWidth={1.75} />
                <span className={s.count}>{counts[f]}</span>
              </span>
              <span className={s.tabName}>{t.filters[f]}</span>
            </Link>
          );
        })}
      </nav>
      {items.length === 0 ? (
        <p className={s.empty}>{t.empty}</p>
      ) : (
        <ul className={s.list} aria-label={t.filters[filter]}>
          {items.map((n) => {
            const category = n.override.category ?? n.generated.category;
            const caption = shownCaption(locale, {
              captionOverride: n.override.caption,
              remark: n.remark,
              caption: { ...n.generated.caption, ...n.override.caption },
            });
            return (
              <li key={n.id}>
                <Link className={s.card} href={`${base}/review/${n.id}`} data-note-id={n.id}>
                  <ReviewThumb src={imgUrl(n.id, 320, n.photoVersion)} noPhoto={t.noPhoto} />
                  <span className={s.cardBody}>
                    {n.status === 'published' ? (
                      <TagTip
                        kind={t.tip.confidence}
                        value={label.confidence(n.generated.confidence)}
                      >
                        <span className={s.chip}>
                          {t.confidenceChip(label.confidence(n.generated.confidence))}
                        </span>
                      </TagTip>
                    ) : (
                      <TagTip
                        kind={t.status}
                        value={[label.status(n.status), label.reason(n.reviewReason)]
                          .filter(Boolean)
                          .join(' · ')}
                      >
                        <span className={`${s.chip} ${n.status === 'failed' ? s.chipDanger : ''}`}>
                          <span className="visually-hidden">
                            {t.status}: {label.status(n.status)},{' '}
                          </span>
                          {label.reason(n.reviewReason)}
                        </span>
                      </TagTip>
                    )}
                    <strong>{label.category(category)}</strong>
                    <span className={s.caption}>{caption}</span>
                    {n.hiddenAt && (
                      <TagTip kind={t.tip.visibility} value={t.hidden}>
                        <span className={s.chip}>
                          <span className="visually-hidden">{t.tip.visibility}: </span>
                          {t.hidden}
                        </span>
                      </TagTip>
                    )}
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
