'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Public Visual Design (public-visual-design)
// The map's key: an icon button, named "Key" with a tooltip like the other icon-only controls, that
// opens what the markers mean (a dot or a numbered circle is coloured by Origin; a photo is a City
// Note pinned to the map). Radix Popover, so it works with keyboard and touch.
import { Info } from 'lucide-react';
import { Popover } from 'radix-ui';
import { IconButton } from '@/components/ui/icon-button';
import { ORIGINS, ORIGIN_LABELS } from '@city-notes/core/taxonomy';
import { messages, type Locale } from '@/lib/i18n';
import { ORIGIN_COLORS } from '@/lib/map-style';
import s from './map.module.css';

export function MapKey({ locale }: { locale: Locale }) {
  const t = messages(locale).map;
  return (
    <Popover.Root>
      {/* data-keepout: Pinned Photos never cover the key. */}
      <Popover.Trigger asChild>
        <IconButton label={t.keyOpen} icon={Info} className={s.keyButton} data-keepout />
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
