'use client';
// @feature City Note Capture (city-note-capture)
// @feature City Note Places (city-note-places)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature Place Search (place-search)
// Location of a photo chosen from the gallery or files: a pin map (with the place search) and, behind
// an "Enter coordinates" disclosure, latitude and longitude fields kept in step with it, with a warning (not a block) for points outside the city's area.
import { isInArea } from '@city-notes/core/geo';
import { Label } from 'radix-ui';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { city } from '@/lib/city';
import { formatCoordinate, parseCoordinate, splitPair, type Axis } from '@/lib/capture/coordinates';
import type { Locale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import ui from '@/components/ui/ui.module.css';
import styles from './capture.module.css';

export type CoordinateText = Record<Axis, string>;
type Point = { lat: number; lon: number };

const FIELDS = [
  { axis: 'lat', limit: 90 },
  { axis: 'lon', limit: 180 },
] as const;

/** The point both fields describe, or null while either is empty or invalid. */
export function readPoint(text: CoordinateText): Point | null {
  const lat = parseCoordinate(text.lat, 'lat');
  const lon = parseCoordinate(text.lon, 'lon');
  return lat.kind === 'ok' && lon.kind === 'ok' ? { lat: lat.value, lon: lon.value } : null;
}

export function ManualLocation({
  locale,
  value,
  onChange,
  children,
}: {
  locale: Locale;
  value: CoordinateText;
  onChange: (next: CoordinateText) => void;
  /** Renders the pin map. */
  children: (point: Point | undefined, onPin: (p: Point) => void) => ReactNode;
}) {
  const t = ownerMessages(locale).coordinates;
  const search = ownerMessages(locale).placeSearch;
  const point = readPoint(value);
  const invalidField = FIELDS.some(
    ({ axis }) => parseCoordinate(value[axis], axis).kind === 'invalid',
  );
  const [expanded, setExpanded] = useState(false);

  const onPaste = (e: React.ClipboardEvent) => {
    const pair = splitPair(e.clipboardData.getData('text'));
    if (!pair) return;
    e.preventDefault();
    onChange(pair);
  };

  return (
    <>
      {children(point ?? undefined, (p) =>
        onChange({ lat: formatCoordinate(p.lat), lon: formatCoordinate(p.lon) }),
      )}
      <details
        className={styles.details}
        open={expanded || invalidField}
        onToggle={(e) => setExpanded(e.currentTarget.open)}
      >
        <summary>{search.enterCoordinates}</summary>
        <p className={styles.muted}>{t.help}</p>
        <div className={styles.coordinates}>
          {FIELDS.map(({ axis, limit }) => {
            const label = t[axis];
            const invalid = parseCoordinate(value[axis], axis).kind === 'invalid';
            return (
              <div key={axis} className={styles.field}>
                <Label.Root htmlFor={axis}>{label}</Label.Root>
                <input
                  id={axis}
                  className={ui.field}
                  inputMode="decimal"
                  autoComplete="off"
                  value={value[axis]}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? `${axis}-error` : undefined}
                  onChange={(e) => onChange({ ...value, [axis]: e.target.value })}
                  onPaste={onPaste}
                />
                {invalid && (
                  <p id={`${axis}-error`} role="alert" className={styles.error}>
                    {t.invalid(label, limit)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </details>
      {point && !isInArea(city.area, point.lon, point.lat) && (
        <p role="status" className={styles.warning}>
          {t.outOfArea}
        </p>
      )}
    </>
  );
}
