// @feature City Note Capture (city-note-capture)
// Captured at for a photo chosen from the gallery or files: prefilled from the EXIF capture time
// (only that tag and its offset are read, never GPS), else from the file's date, and edited as
// Athens wall time ("YYYY-MM-DDTHH:mm:ss", the value of a datetime-local input).

export type CapturedAtPrefill = { local: string; source: 'photo' | 'file' };

const wallParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Athens',
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

export function instantToAthensWall(instant: Date): string {
  const p = Object.fromEntries(wallParts.formatToParts(instant).map((x) => [x.type, x.value]));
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

const athensOffsetMs = (at: number) => wallAsUtc(instantToAthensWall(new Date(at)))! - at;

/**
 * Athens wall time as an ISO instant, whatever the device's time zone. The hour repeated in autumn
 * means its first occurrence; the hour skipped in spring is shifted forward.
 */
export function athensWallToIso(local: string): string | null {
  const wall = wallAsUtc(local);
  if (wall === null) return null;
  const before = wall - athensOffsetMs(wall - 86_400_000);
  const after = wall - athensOffsetMs(wall + 86_400_000);
  const matches = (t: number) => t + athensOffsetMs(t) === wall;
  return new Date(!matches(before) && matches(after) ? after : before).toISOString();
}

export type CapturedAtCheck = { iso: string } | { problem: 'empty' | 'future' };

export function checkCapturedAt(local: string, now = Date.now()): CapturedAtCheck {
  const iso = athensWallToIso(local);
  if (!iso) return { problem: 'empty' };
  return Date.parse(iso) > now ? { problem: 'future' } : { iso };
}

/** EXIF "YYYY:MM:DD HH:mm:ss", with an optional "+03:00" offset, as Athens wall time. */
function exifToAthensWall(taken: unknown, offset: unknown): string | null {
  if (typeof taken !== 'string') return null;
  const m = /^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d:\d\d)/.exec(taken);
  if (!m) return null;
  const local = `${m[1]}-${m[2]}-${m[3]}T${m[4]}`;
  if (wallAsUtc(local) === null) return null;
  if (typeof offset !== 'string' || !/^[+-]\d\d:\d\d/.test(offset)) return local;
  const instant = new Date(`${local}${offset.slice(0, 6)}`);
  return Number.isNaN(instant.getTime()) ? local : instantToAthensWall(instant);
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
    return exifToAthensWall(tags?.DateTimeOriginal, tags?.OffsetTimeOriginal);
  } catch {
    return null; // WebP, PNG and damaged files: the lite build cannot read them
  }
}

export async function readCapturedAt(file: File): Promise<CapturedAtPrefill> {
  const taken = await readExifWall(file);
  if (taken) return { local: taken, source: 'photo' };
  return { local: instantToAthensWall(new Date(file.lastModified || Date.now())), source: 'file' };
}
