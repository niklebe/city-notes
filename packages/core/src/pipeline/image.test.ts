// @feature City Note Analysis (city-note-analysis)
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { testPhoto } from '../testing/photos';
import { processPhoto } from './image';

describe('processPhoto (L0 images)', () => {
  it('makes 320/800/1600 WebP variants without EXIF, and a bounded analysis JPEG', async () => {
    const original = await testPhoto(1);
    expect((await sharp(original).metadata()).exif).toBeDefined();
    const out = await processPhoto(original);
    for (const w of [320, 800, 1600] as const) {
      const m = await sharp(out.variants[w]).metadata();
      expect(m.format).toBe('webp');
      expect(m.width).toBe(w);
      expect(m.exif).toBeUndefined();
    }
    const a = await sharp(out.analysisJpeg).metadata();
    expect(a.format).toBe('jpeg');
    expect(Math.max(a.width!, a.height!)).toBeLessThanOrEqual(1568);
    expect(a.exif).toBeUndefined();
  });

  it('rejects data that is not an image', async () => {
    await expect(processPhoto(Buffer.from('not a photo'))).rejects.toThrow(/cannot be decoded/);
  });
});
