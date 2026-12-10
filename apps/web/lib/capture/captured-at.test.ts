// @feature City Note Capture (city-note-capture)
// @feature City Configuration (city-configuration)
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { readCapturedAt } from './captured-at';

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
  it('converts an EXIF time with an offset to Athens wall time', async () => {
    const file = await photo({
      DateTimeOriginal: '2026:01:14 18:30:05',
      OffsetTimeOriginal: '+09:00',
    });
    expect(await readCapturedAt(file)).toEqual({ local: '2026-01-14T11:30:05', source: 'photo' });
  });
});
