// @feature City Note Capture (city-note-capture)
// @feature City Configuration (city-configuration)
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { wallToIso, checkCapturedAt, instantToWall, readCapturedAt } from './captured-at';

// A device far from Athens: nothing may depend on its time zone.
beforeAll(() => void vi.stubEnv('TZ', 'Pacific/Auckland'));
afterAll(() => void vi.unstubAllEnvs());

const FILE_DATE = Date.parse('2026-03-10T08:15:30Z'); // 10:15:30 in Athens

async function photo(exif?: Record<string, string>, format: 'jpeg' | 'webp' = 'jpeg') {
  let image = sharp({ create: { width: 4, height: 4, channels: 3, background: '#888' } });
  if (exif)
    image = image.withExif({
      IFD2: exif,
      IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '37/1 59/1 0/1' },
    });
  const bytes = await image.toFormat(format).toBuffer();
  return new File([new Uint8Array(bytes)], `p.${format}`, {
    type: `image/${format}`,
    lastModified: FILE_DATE,
  });
}

describe('readCapturedAt', () => {
  it('takes the EXIF capture time as Athens wall time when there is no offset', async () => {
    const file = await photo({ DateTimeOriginal: '2026:07:14 18:30:05' });
    expect(await readCapturedAt(file)).toEqual({ local: '2026-07-14T18:30:05', source: 'photo' });
  });

  it('converts an EXIF time with an offset to Athens wall time', async () => {
    const file = await photo({
      DateTimeOriginal: '2026:01:14 18:30:05',
      OffsetTimeOriginal: '+09:00',
    });
    expect(await readCapturedAt(file)).toEqual({ local: '2026-01-14T11:30:05', source: 'photo' });
  });

  it.each([
    ['no EXIF', () => photo()],
    ['a blank EXIF time', () => photo({ DateTimeOriginal: '0000:00:00 00:00:00' })],
    ['WebP', () => photo({ DateTimeOriginal: '2026:07:14 18:30:05' }, 'webp')],
    [
      'an unreadable file',
      async () => new File(['not a photo'], 'x.jpg', { lastModified: FILE_DATE }),
    ],
  ])('falls back to the file date for %s', async (_, make) => {
    expect(await readCapturedAt(await make())).toEqual({
      local: '2026-03-10T10:15:30',
      source: 'file',
    });
  });
});

describe('Athens wall time', () => {
  it.each([
    ['2026-07-14T18:30', '2026-07-14T15:30:00.000Z'], // summer, +03:00
    ['2026-01-14T18:30:05', '2026-01-14T16:30:05.000Z'], // winter, +02:00
    ['2026-10-25T03:30', '2026-10-25T00:30:00.000Z'], // repeated hour: first occurrence
    ['2026-03-29T03:30', '2026-03-29T01:30:00.000Z'], // skipped hour: shifted forward
  ])('%s is %s', (local, iso) => {
    expect(new Date().getTimezoneOffset()).toBeLessThan(-600);
    expect(wallToIso(local)).toBe(iso);
  });

  it('turns an instant back into wall time', () => {
    expect(instantToWall(new Date('2026-07-14T21:00:00Z'))).toBe('2026-07-15T00:00:00');
  });

  it.each(['', '2026-07-14', '2026-02-30T10:00', 'yesterday'])('rejects %j', (local) => {
    expect(wallToIso(local)).toBeNull();
  });

  it('refuses empty and future values', () => {
    const now = Date.parse('2026-07-14T15:30:00Z');
    expect(checkCapturedAt('', now)).toEqual({ problem: 'empty' });
    expect(checkCapturedAt('2026-07-14T18:31', now)).toEqual({ problem: 'future' });
    expect(checkCapturedAt('2026-07-14T18:30', now)).toEqual({ iso: '2026-07-14T15:30:00.000Z' });
  });
});
