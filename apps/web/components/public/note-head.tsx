// @feature Public Visual Design (public-visual-design)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Owner Dashboard (owner-dashboard)
// The header line of City Note details and of the review item: the way back or close as an icon
// button, then a left-aligned title: the Category's icon in a round badge on its Origin tint, the
// Category, and below it a muted line (the most local place; on review, "{place} · {status}"). The
// badge is hidden from assistive technology (the h1 names the Category) and explains itself on hover.
import type { ReactNode } from 'react';
import { TagTip } from '@/components/ui/icon-button';
import type { Origin } from '@city-notes/core/taxonomy';
import { CategoryIcon } from './taxonomy-icons';
import s from './note-head.module.css';

type Props = {
  /** The back or close icon button. */
  control: ReactNode;
  category: string | null;
  categoryLabel: string;
  /** The word "Category" in the page's language, for the badge's tooltip. */
  categoryKind: string;
  origin: Origin | null;
  sub?: string;
};

export function NoteHead({ control, category, categoryLabel, categoryKind, origin, sub }: Props) {
  return (
    <header className={s.head} data-origin={origin ?? 'none'} data-note-head>
      <div className={s.control}>{control}</div>
      <TagTip kind={categoryKind} value={categoryLabel}>
        <span className={s.badge} aria-hidden>
          <CategoryIcon of={category} size={20} strokeWidth={1.75} />
        </span>
      </TagTip>
      <div className={s.titles}>
        <h1 className={s.title} tabIndex={-1}>
          {categoryLabel}
        </h1>
        {sub && <p className={s.sub}>{sub}</p>}
      </div>
    </header>
  );
}
