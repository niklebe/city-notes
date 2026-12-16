'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Public Visual Design (public-visual-design)
// Shows or hides the Pinned Photos: an icon-only Radix Toggle beside the map's Key, named with a
// tooltip like the other icon buttons (ADR 0029), its on/off state announced through aria-pressed.
// The markers below are never affected.
import { Image as ImageIcon, ImageOff } from 'lucide-react';
import { Toggle } from 'radix-ui';
import { IconButton } from '@/components/ui/icon-button';
import { messages, type Locale } from '@/lib/i18n';
import s from './map.module.css';

export function MapPhotosToggle({
  locale,
  pressed,
  onPressedChange,
}: {
  locale: Locale;
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
}) {
  const t = messages(locale).map;
  return (
    <Toggle.Root asChild pressed={pressed} onPressedChange={onPressedChange}>
      {/* data-keepout: Pinned Photos never cover the toggle. */}
      <IconButton
        label={t.photosToggle}
        icon={pressed ? ImageIcon : ImageOff}
        className={s.photosToggle}
        data-keepout
      />
    </Toggle.Root>
  );
}
