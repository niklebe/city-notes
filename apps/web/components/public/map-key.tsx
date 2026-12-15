'use client';
// @feature Map And List Browsing (browse-map-and-list)
// The map's key: a small button that opens what the markers mean (a dot or a numbered circle is
// coloured by Origin; a photo is a City Note pinned to the map). Radix Popover, so it works with
// keyboard and touch.
import { Popover } from 'radix-ui';
import { ORIGINS, ORIGIN_LABELS } from '@city-notes/core/taxonomy';
import { messages, type Locale } from '@/lib/i18n';
import { ORIGIN_COLORS } from '@/lib/map-style';
import s from './map.module.css';

export function MapKey({ locale }: { locale: Locale }) {
  const t = messages(locale).map;
  return (
    <Popover.Root>
      {/* data-keepout: Pinned Photos never cover the key. */}
      <Popover.Trigger className={s.keyButton} data-keepout>
        {t.keyOpen}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className={s.keyPanel} side="top" align="start" sideOffset={8}>
          <p className={s.keyTitle}>{t.key}</p>
          <ul className={s.keyList}>
            {ORIGINS.map((o) => (
              <li key={o}>
                <span className={s.keyDot} style={{ background: ORIGIN_COLORS[o] }} aria-hidden />
                {ORIGIN_LABELS[o][locale] ?? o}
              </li>
            ))}
          </ul>
          <p className={s.keyNote}>{t.keyCount}</p>
          <p className={s.keyNote}>{t.keyPhoto}</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
