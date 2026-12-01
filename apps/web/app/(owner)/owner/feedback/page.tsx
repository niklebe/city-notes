// @feature Feedback Board (feedback-board)
// Owner moderation (phone-first): pending Suggestions first (approve, reject, merge into another),
// then approved ones (roadmap status, public response, merge). Plain-text rendering throughout.
import Link from 'next/link';
import { Suspense } from 'react';
import { listModeration, RESPONSE_MAX, ROADMAP_STATUSES } from '@ra/core/feedback';
import s from '@/components/feedback/feedback.module.css';
import { database } from '@/lib/db';
import { messages } from '@/lib/i18n';
import { requireOwnerPage } from '@/lib/owner';
import { approve, merge, reject, saveRoadmap } from './actions';

export const metadata = { title: 'Feedback · Rediculous Athens', robots: 'noindex' };

const NOTICES: Record<string, string> = {
  approved: 'Approved.',
  rejected: 'Rejected.',
  merged: 'Merged.',
  saved: 'Saved.',
};

async function Moderation({
  searchParams,
}: {
  searchParams: PageProps<'/owner/feedback'>['searchParams'];
}) {
  await requireOwnerPage();
  const sp = await searchParams;
  const items = await listModeration(database().db);
  const pending = items.filter((i) => i.status === 'pending');
  const approvedItems = items.filter((i) => i.status === 'approved');
  const roadmap = messages('en').feedback.roadmap;
  const notice = typeof sp.done === 'string' ? NOTICES[sp.done] : undefined;
  const error = typeof sp.error === 'string' ? sp.error : undefined;

  const mergeForm = (id: string) => {
    const targets = items.filter((t) => t.id !== id);
    if (!targets.length) return null;
    return (
      <form action={merge.bind(null, id)} className={s.modActions}>
        <label className={s.field}>
          <span>Merge into</span>
          <select name="into" required defaultValue="">
            <option value="" disabled>
              Choose a Suggestion…
            </option>
            {targets.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title} ({t.votes})
              </option>
            ))}
          </select>
        </label>
        <button type="submit">Merge</button>
      </form>
    );
  };

  return (
    <div className="flow">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h1>Feedback</h1>
        <Link href="/owner">Owner</Link>
      </div>
      <p role="status">{notice ?? (error ? `Could not do that (${error}).` : '')}</p>

      <h2>Pending ({pending.length})</h2>
      {pending.length === 0 && <p className={s.empty}>Nothing waiting.</p>}
      <ul className={s.list} aria-label="Pending suggestions">
        {pending.map((i) => (
          <li key={i.id} className={s.modItem} data-status="pending" data-suggestion-id={i.id}>
            <strong className={s.title}>{i.title}</strong>
            {i.body && <p className={s.text}>{i.body}</p>}
            {i.displayName && <p className={s.byline}>by {i.displayName}</p>}
            <div className={s.modActions}>
              <form action={approve.bind(null, i.id)}>
                <button type="submit" data-primary>
                  Approve
                </button>
              </form>
              <form action={reject.bind(null, i.id)}>
                <button type="submit">Reject</button>
              </form>
            </div>
            {mergeForm(i.id)}
          </li>
        ))}
      </ul>

      <h2>Approved ({approvedItems.length})</h2>
      <ul className={s.list} aria-label="Approved suggestions">
        {approvedItems.map((i) => (
          <li key={i.id} className={s.modItem} data-status="approved" data-suggestion-id={i.id}>
            <strong className={s.title}>
              {i.title} · {i.votes} votes
            </strong>
            {i.body && <p className={s.text}>{i.body}</p>}
            <form action={saveRoadmap.bind(null, i.id)} className="flow">
              <label className={s.field}>
                <span>Roadmap status</span>
                <select name="roadmapStatus" defaultValue={i.roadmapStatus}>
                  {ROADMAP_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {roadmap[st]}
                    </option>
                  ))}
                </select>
              </label>
              <label className={s.field}>
                <span>Public response</span>
                <textarea
                  name="ownerResponse"
                  rows={2}
                  maxLength={RESPONSE_MAX}
                  defaultValue={i.ownerResponse ?? ''}
                />
              </label>
              <div className={s.modActions}>
                <button type="submit" data-primary>
                  Save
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

export default function FeedbackModerationPage(props: PageProps<'/owner/feedback'>) {
  return (
    <main className="u-container" style={{ paddingBlock: 'var(--space-l)' }}>
      <Suspense fallback={null}>
        <Moderation searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
