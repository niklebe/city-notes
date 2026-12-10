'use client';
// @feature Feedback Board (feedback-board)
// Upvote toggle. The board page is cached and shared, so which Suggestions this browser has voted
// for is fetched separately (private, uncached) once per page and shared through a tiny store.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { messages, type Locale } from '@/lib/i18n';
import ui from '@/components/ui/ui.module.css';
import s from './feedback.module.css';

let voted = new Set<string>();
let loaded: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function loadVotes() {
  loaded ??= fetch('/api/feedback/votes', { cache: 'no-store' })
    .then((r) => (r.ok ? (r.json() as Promise<{ voted: string[] }>) : { voted: [] }))
    .then((d) => {
      voted = new Set(d.voted);
      emit();
    })
    .catch(() => undefined);
  return loaded;
}

function useVoted(id: string) {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => voted.has(id),
    () => false,
  );
}

export function VoteButton({ id, votes, locale }: { id: string; votes: number; locale: Locale }) {
  const t = messages(locale).feedback.board;
  const isVoted = useVoted(id);
  const [count, setCount] = useState(votes);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadVotes();
  }, []);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const on = !isVoted;
    try {
      const res = await fetch('/api/feedback/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ suggestionId: id, on }),
      });
      if (res.status === 429) return setError(t.rateLimited);
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { voted: boolean; votes: number };
      if (data.voted) voted.add(id);
      else voted.delete(id);
      voted = new Set(voted);
      emit();
      setCount(data.votes);
    } catch {
      setError(messages(locale).feedback.form.errors.unknown);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={`${ui.button} ${s.voteButton}`}
        aria-pressed={isVoted}
        aria-label={`${isVoted ? t.removeUpvote : t.upvote}: ${t.votes_n(count)}`}
        onClick={() => void toggle()}
        disabled={busy}
      >
        <span aria-hidden>▲</span>
        <span className={s.voteCount}>{count}</span>
      </button>
      {error && (
        <span role="alert" className={s.voteError}>
          {error}
        </span>
      )}
    </>
  );
}
