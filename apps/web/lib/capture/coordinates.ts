// @feature City Note Capture (city-note-capture)
// @feature City Configuration (city-configuration)
// Coordinates the Owner types or pastes for a photo chosen from the gallery or files: decimal
// degrees, latitude first, with a decimal point or a single decimal comma.
import { city } from '../city';

/** Where a pin map starts when there is no point yet. */
export const PIN_START = { lat: city.map.pinStart[1], lon: city.map.pinStart[0] };

const LIMIT = { lat: 90, lon: 180 } as const;
const NUMBER = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/;

export type Axis = keyof typeof LIMIT;
export type Coordinate = { kind: 'empty' } | { kind: 'invalid' } | { kind: 'ok'; value: number };

const toNumber = (text: string) => (NUMBER.test(text) ? Number(text.replace(',', '.')) : null);

export function parseCoordinate(text: string, axis: Axis): Coordinate {
  const trimmed = text.trim();
  if (!trimmed) return { kind: 'empty' };
  const value = toNumber(trimmed);
  return value === null || Math.abs(value) > LIMIT[axis]
    ? { kind: 'invalid' }
    : { kind: 'ok', value };
}

/** "lat, lon" separated by comma plus space, semicolon or space; null for anything else. */
export function splitPair(text: string): { lat: string; lon: string } | null {
  const parts = text.trim().split(/\s*;\s*|,\s+|\s+/);
  if (parts.length !== 2) return null;
  const [lat, lon] = parts as [string, string];
  return toNumber(lat) === null || toNumber(lon) === null ? null : { lat, lon };
}

/** Six decimals is about 0.1 m. */
export const formatCoordinate = (value: number) => String(Number(value.toFixed(6)));
