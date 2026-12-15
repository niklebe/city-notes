'use client';
// @feature Map And List Browsing (browse-map-and-list)
// A Pinned Photo (GLOSSARY.md): a City Note's photo in a tilted instant-print frame, held to the
// map by a pushpin in its Origin colour. An HTML marker on top of the map layers; the map keeps
// at most a dozen of them (lib/pinned-photos.ts decides which). Sizes come from CSS only.
import { imgUrl } from '@/lib/img';
import { useEffect, useRef, type CSSProperties } from 'react';
import { Marker } from 'react-map-gl/maplibre';
import { messages, type Locale } from '@/lib/i18n';
import type { Placement } from '@/lib/pinned-photos';
import { categoryLabel } from './tile';
import s from './map.module.css';

export type PinnedPhotoItem = {
  placement: Placement;
  /** Where the pushpin is on the map. */
  lngLat: [number, number];
  category: string | null;
  origin: string;
  /** The photo version, for the image URL. */
  version: number;
};

const ORIGIN_VAR: Record<string, string> = {
  neglect: 'var(--origin-neglect)',
  misuse: 'var(--origin-misuse)',
  'municipal-made': 'var(--origin-municipal)',
};

export function PinnedPhoto({
  item,
  locale,
  loaded,
  hidden,
  onOpen,
  onLoad,
  onError,
}: {
  item: PinnedPhotoItem;
  locale: Locale;
  /** The photo has loaded: only then is the card drawn and the dot hidden. */
  loaded: boolean;
  /** True while the map is moving, because the clusters under the photos are changing. */
  hidden: boolean;
  onOpen: (item: PinnedPhotoItem) => void;
  onLoad: (id: string) => void;
  onError: (id: string) => void;
}) {
  const { placement: p, lngLat, category, origin } = item;
  const t = messages(locale);
  const img = useRef<HTMLImageElement>(null);

  const settle = (ok: boolean) => (ok ? onLoad(p.id) : onError(p.id));
  // A cached image can finish before React attaches its handlers.
  useEffect(() => {
    const el = img.current;
    if (el?.complete) settle(el.naturalWidth > 0);
    // Only once per mounted photo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const style = {
    left: p.left,
    top: p.top,
    transformOrigin: `${-p.left}px ${-p.top}px`,
    '--tilt': `${p.angle}deg`,
    '--pin-x': `${-p.left}px`,
    '--pin-y': `${-p.top}px`,
    '--pin-color': ORIGIN_VAR[origin] ?? 'var(--origin-none)',
  } as CSSProperties;

  return (
    <Marker
      longitude={lngLat[0]}
      latitude={lngLat[1]}
      anchor="center"
      style={{ zIndex: 1 }}
      onClick={(e) => {
        // Otherwise the map handles the same click and may zoom into a cluster beneath.
        e.originalEvent.stopPropagation();
        onOpen(item);
      }}
    >
      <button
        type="button"
        className={`${s.photo} ${s.photoSize}`}
        style={style}
        data-testid="pinned-photo"
        data-note-id={p.id}
        data-shown={loaded && !hidden}
        aria-label={t.map.pinnedPhoto(categoryLabel(locale, category))}
      >
        <span className={s.photoFrame}>
          {/* eslint-disable-next-line @next/next/no-img-element -- immutable /img variant */}
          <img
            ref={img}
            className={s.photoImg}
            src={imgUrl(p.id, 320, item.version)}
            alt=""
            width={320}
            height={320}
            decoding="async"
            draggable={false}
            onLoad={() => settle(true)}
            onError={() => settle(false)}
          />
        </span>
      </button>
    </Marker>
  );
}
