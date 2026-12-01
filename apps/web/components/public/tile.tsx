// @feature Map And List Browsing (browse-map-and-list)
// One photo-wall tile: the photo with the Joke over it, the Category and the Neighbourhood.
// Responsive WebP variants through the immutable /img route (ADR 0007).
import type { WallTile } from '@ra/core/browse/queries';
import { CATEGORY_LABELS, type Category } from '@ra/core/taxonomy';
import { pick, type Locale } from '@/lib/i18n';
import s from './wall.module.css';

export function imgSrcSet(id: string) {
  return `/img/${id}/320.webp 320w, /img/${id}/800.webp 800w, /img/${id}/1600.webp 1600w`;
}

export function categoryLabel(locale: Locale, category: string | null): string {
  return category && category in CATEGORY_LABELS
    ? CATEGORY_LABELS[category as Category][locale]
    : '';
}

/** Neighbourhood names arrive in the source's capitals ("ΕΞΑΡΧΕΙΑ"); CSS shows them as small caps. */
export function placeName(
  locale: Locale,
  t: Pick<WallTile, 'neighbourhoodNameEl' | 'neighbourhoodNameEn'>,
) {
  return pick(locale, { el: t.neighbourhoodNameEl, en: t.neighbourhoodNameEn });
}

export function Tile({ tile, locale, eager }: { tile: WallTile; locale: Locale; eager?: boolean }) {
  const joke = pick(locale, { el: tile.jokeEl, en: tile.jokeEn });
  const caption = pick(locale, { el: tile.captionEl, en: tile.captionEn });
  const place = placeName(locale, tile);
  return (
    <li
      className={s.tile}
      data-note-id={tile.id}
      data-ridiculousness={tile.ridiculousness ?? undefined}
      data-origin={tile.origin ?? 'none'}
    >
      <a className={s.link} href={`/${locale}/notes/${tile.id}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- fixed variants from the immutable /img route */}
        <img
          className={s.photo}
          src={`/img/${tile.id}/800.webp`}
          srcSet={imgSrcSet(tile.id)}
          sizes={
            tile.ridiculousness === 'legendary'
              ? '(min-width: 60rem) 33vw, (min-width: 30rem) 66vw, 100vw'
              : '(min-width: 60rem) 17vw, (min-width: 30rem) 33vw, 100vw'
          }
          alt={caption}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : undefined}
          decoding="async"
        />
        <span className={s.overlay}>
          <span className={s.joke}>{joke}</span>
          <span className={s.meta}>
            <span className={s.category}>{categoryLabel(locale, tile.category)}</span>
            {place && <span className={s.place}>{place}</span>}
          </span>
        </span>
      </a>
    </li>
  );
}
