// @feature Feedback Board (feedback-board)
// @feature Owner Interface Language (owner-interface-language)
// Owner moderation (phone-first): pending Suggestions first (approve, reject, merge into another),
// then approved ones (roadmap status, public response, merge). Plain-text rendering throughout.
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { listModeration, RESPONSE_MAX, ROADMAP_STATUSES } from '@city-notes/core/feedback';
import s from '@/components/feedback/feedback.module.css';
import { database } from '@/lib/db';
import { messages } from '@/lib/i18n';
import { toLocale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import { requireOwnerPage } from '@/lib/owner';
import { approve, merge, reject, saveRoadmap } from './actions';

type Props = PageProps<'/[lang]/owner/feedback'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: ownerMessages(toLocale((await params).lang)).titles.feedback };
}

async function Moderation({ params, searchParams }: Props) {
  const locale = await requireOwnerPage((await params).lang);
  const sp = await searchParams;
  const items = await listModeration(database().db);
  const pending = items.filter((i) => i.status === 'pending');
  const approvedItems = items.filter((i) => i.status === 'approved');
  const { roadmap, board } = messages(locale).feedback;
  const t = ownerMessages(locale).moderation;
  const notice = typeof sp.done === 'string' ? t.done[sp.done] : undefined;
  const error = typeof sp.error === 'string' ? (t.errors[sp.error] ?? sp.error) : undefined;

  const mergeForm = (id: string) => {
    const targets = items.filter((o) => o.id !== id);
    if (!targets.length) return null;
    return (
      <form action={merge.bind(null, locale, id)} className={s.modActions}>
        <label className={s.field}>
          <span>{t.mergeInto}</span>
          <select name="into" required defaultValue="">
            <option value="" disabled>
              {t.choose}
            </option>
            {targets.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title} ({o.votes})
              </option>
            ))}
          </select>
        </label>
        <button type="submit">{t.merge}</button>
      </form>
    );
  };

  return (
    <div className="flow">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h1>{t.heading}</h1>
        <Link href={`/${locale}/owner`}>{t.home}</Link>
      </div>
      <p role="status">{notice ?? (error ? t.couldNot(error) : '')}</p>

      <h2>{t.pending(pending.length)}</h2>
      {pending.length === 0 && <p className={s.empty}>{t.nothingWaiting}</p>}
      <ul className={s.list} aria-label={t.pendingList}>
        {pending.map((i) => (
          <li key={i.id} className={s.modItem} data-status="pending" data-suggestion-id={i.id}>
            <strong className={s.title}>{i.title}</strong>
            {i.body && <p className={s.text}>{i.body}</p>}
            {i.displayName && <p className={s.byline}>{board.by(i.displayName)}</p>}
            <div className={s.modActions}>
              <form action={approve.bind(null, locale, i.id)}>
                <button type="submit" data-primary>
                  {t.approve}
                </button>
              </form>
              <form action={reject.bind(null, locale, i.id)}>
                <button type="submit">{t.reject}</button>
              </form>
            </div>
            {mergeForm(i.id)}
          </li>
        ))}
      </ul>

      <h2>{t.approved(approvedItems.length)}</h2>
      <ul className={s.list} aria-label={t.approvedList}>
        {approvedItems.map((i) => (
          <li key={i.id} className={s.modItem} data-status="approved" data-suggestion-id={i.id}>
            <strong className={s.title}>
              {i.title} · {board.votes_n(i.votes)}
            </strong>
            {i.body && <p className={s.text}>{i.body}</p>}
            <form action={saveRoadmap.bind(null, locale, i.id)} className="flow">
              <label className={s.field}>
                <span>{board.status}</span>
                <select name="roadmapStatus" defaultValue={i.roadmapStatus}>
                  {ROADMAP_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {roadmap[st]}
                    </option>
                  ))}
                </select>
              </label>
              <label className={s.field}>
                <span>{t.response}</span>
                <textarea
                  name="ownerResponse"
                  rows={2}
                  maxLength={RESPONSE_MAX}
                  defaultValue={i.ownerResponse ?? ''}
                />
              </label>
              <div className={s.modActions}>
                <button type="submit" data-primary>
                  {t.save}
                </button>
              </div>
            </form>
            {mergeForm(i.id)}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function FeedbackModerationPage(props: Props) {
  return (
    <main className="u-container" style={{ paddingBlock: 'var(--space-l)' }}>
      <Suspense fallback={null}>
        <Moderation {...props} />
      </Suspense>
    </main>
  );
}
