// @feature Map And List Browsing (browse-map-and-list)
// One photo-wall print: the photo only, named by the City Note's caption.
// Responsive WebP variants through the immutable /img route (ADR 0007).
import Link from 'next/link';
import type { WallTile } from '@city-notes/core/browse/queries';
import { CATEGORY_LABELS, type Category } from '@city-notes/core/taxonomy';
import { shownCaption } from '@/lib/caption';
import type { Locale } from '@/lib/i18n';
import { tiltFor } from '@/lib/pinned-photos';
import print from './print.module.css';
import s from './wall.module.css';

export function imgSrcSet(id: string) {
  return `/img/${id}/320.webp 320w, /img/${id}/800.webp 800w, /img/${id}/1600.webp 1600w`;
}

export function categoryLabel(locale: Locale, category: string | null): string {
  return category && category in CATEGORY_LABELS
    ? (CATEGORY_LABELS[category as Category][locale] ?? '')
    : '';
}

export function Tile({ tile, locale, eager }: { tile: WallTile; locale: Locale; eager?: boolean }) {
  return (
    <li
      className={`${print.print} ${print.tilted} ${s.tile}`}
      style={{ '--tilt': `${tiltFor(tile.id)}deg` } as React.CSSProperties}
      data-note-id={tile.id}
      data-ridiculousness={tile.ridiculousness ?? undefined}
      data-origin={tile.origin ?? 'none'}
    >
      <Link className={s.link} href={`/${locale}/notes/${tile.id}`} scroll={false}>
        {/* eslint-disable-next-line @next/next/no-img-element -- fixed variants from the immutable /img route */}
        <img
          className={s.photo}
          src={`/img/${tile.id}/800.webp`}
          srcSet={imgSrcSet(tile.id)}
          sizes={
            tile.ridiculousness === 'legendary'
              ? '(min-width: 100rem) 50vw, (min-width: 60rem) 25vw, (min-width: 30rem) 66vw, 100vw'
              : '(min-width: 60rem) 25vw, (min-width: 30rem) 33vw, 100vw'
          }
          alt={shownCaption(locale, tile)}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : undefined}
          decoding="async"
        />
      </Link>
    </li>
  );
}
