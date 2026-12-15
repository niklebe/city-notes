'use client';
// @feature Feedback Board (feedback-board)
// @feature Public Visual Design (public-visual-design)
// On phones the suggestion form is far below the list, so a "Write a suggestion" bar is pinned to the
// bottom of the screen. It scrolls to the form and focuses its first field, and it goes away while
// the form is in view, so it never covers it. Wide screens show the form beside the list: no bar.
import { PenLine } from 'lucide-react';
import { useEffect, useState } from 'react';
import ui from '@/components/ui/ui.module.css';
import s from './feedback.module.css';

/** The element that holds the form, which may still be loading when the page first shows. */
export const SUGGEST_ANCHOR = 'suggest-anchor';

export function SuggestBar({ label }: { label: string }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const anchor = document.getElementById(SUGGEST_ANCHOR);
    if (!anchor) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry!.isIntersecting));
    observer.observe(anchor);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={s.bar} hidden={!visible}>
      <button
        type="button"
        className={`${ui.primary} ${s.barButton}`}
        onClick={() => {
          const anchor = document.getElementById(SUGGEST_ANCHOR);
          anchor?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          // The form may still be loading: focus it when it is there.
          anchor?.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true });
        }}
      >
        <PenLine size={20} aria-hidden strokeWidth={1.75} />
        {label}
      </button>
    </div>
  );
}
