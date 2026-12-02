// @feature City Note Capture (city-note-capture)
// @feature City Configuration (city-configuration)
// Captured at for a photo chosen from the gallery or files: prefilled from the EXIF capture time
// (only that tag and its offset are read, never GPS), else from the file's date, and edited as
// wall time in the city ("YYYY-MM-DDTHH:mm:ss", the value of a datetime-local input).
import { city } from '../city';

export type CapturedAtPrefill = { local: string; source: 'photo' | 'file' };

const formats = new Map<string, Intl.DateTimeFormat>();
const wallParts = (timeZone: string) => {
  let format = formats.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formats.set(timeZone, format);
  }
  return format;
};

export function instantToWall(instant: Date, timeZone = city.timeZone): string {
  const p = Object.fromEntries(
    wallParts(timeZone)
      .formatToParts(instant)
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;
}

/** The wall time read as if it were UTC; null unless it is a real date and time. */
function wallAsUtc(local: string): number | null {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d)(?:\.\d+)?)?$/.exec(local);
  if (!m) return null;
  const full = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6] ?? '00'}`;
  const ms = Date.parse(`${full}Z`);
  return Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 19) !== full ? null : ms;
}

const offsetMs = (at: number, timeZone: string) =>
  wallAsUtc(instantToWall(new Date(at), timeZone))! - at;

/**
 * Wall time in the city as an ISO instant, whatever the device's time zone. The hour repeated in autumn
 * means its first occurrence; the hour skipped in spring is shifted forward.
 */
export function wallToIso(local: string, timeZone = city.timeZone): string | null {
  const wall = wallAsUtc(local);
  if (wall === null) return null;
  const before = wall - offsetMs(wall - 86_400_000, timeZone);
  const after = wall - offsetMs(wall + 86_400_000, timeZone);
  const matches = (t: number) => t + offsetMs(t, timeZone) === wall;
  return new Date(!matches(before) && matches(after) ? after : before).toISOString();
}

export type CapturedAtCheck = { iso: string } | { problem: 'empty' | 'future' };

export function checkCapturedAt(local: string, now = Date.now()): CapturedAtCheck {
  const iso = wallToIso(local);
  if (!iso) return { problem: 'empty' };
  return Date.parse(iso) > now ? { problem: 'future' } : { iso };
}

/** EXIF "YYYY:MM:DD HH:mm:ss", with an optional "+03:00" offset, as wall time in the city. */
function exifToWall(taken: unknown, offset: unknown): string | null {
  if (typeof taken !== 'string') return null;
  const m = /^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d:\d\d)/.exec(taken);
  if (!m) return null;
  const local = `${m[1]}-${m[2]}-${m[3]}T${m[4]}`;
  if (wallAsUtc(local) === null) return null;
  if (typeof offset !== 'string' || !/^[+-]\d\d:\d\d/.test(offset)) return local;
  const instant = new Date(`${local}${offset.slice(0, 6)}`);
  return Number.isNaN(instant.getTime()) ? local : instantToWall(instant);
}

async function readExifWall(file: Blob): Promise<string | null> {
  try {
    const { default: exifr } = await import('exifr/dist/lite.esm.mjs');
    // Block options: the lite build throws on a top-level `pick`.
    const tags = await exifr.parse(await file.arrayBuffer(), {
      exif: { pick: ['DateTimeOriginal', 'OffsetTimeOriginal'] },
      gps: false,
      interop: false,
      reviveValues: false,
    });
    return exifToWall(tags?.DateTimeOriginal, tags?.OffsetTimeOriginal);
  } catch {
    return null; // WebP, PNG and damaged files: the lite build cannot read them
  }
}

export async function readCapturedAt(file: File): Promise<CapturedAtPrefill> {
  const taken = await readExifWall(file);
  if (taken) return { local: taken, source: 'photo' };
  return { local: instantToWall(new Date(file.lastModified || Date.now())), source: 'file' };
}
