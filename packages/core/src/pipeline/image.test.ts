// @feature City Note Analysis (city-note-analysis)
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { testPhoto } from '../testing/photos';
import { hammingDistance, PHASH_MAX_DISTANCE, processPhoto, qualityOf } from './image';
import { retryDelay } from './flow';
import { ModelError } from '../analysis/types';
import { RETRY_DELAYS_MS } from '../queues';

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

  it('never enlarges a small photo', async () => {
    const out = await processPhoto(await testPhoto(2, { width: 600, height: 450 }));
    expect((await sharp(out.variants[1600]).metadata()).width).toBe(600);
  });

  it('gives near-identical photos close hashes and different photos distant ones', async () => {
    const a = await processPhoto(await testPhoto(1));
    const a2 = await processPhoto(await testPhoto(1, { brightness: 1.05, quality: 60 }));
    const b = await processPhoto(await testPhoto(3));
    expect(hammingDistance(a.phash, a2.phash)).toBeLessThanOrEqual(PHASH_MAX_DISTANCE);
    expect(hammingDistance(a.phash, b.phash)).toBeGreaterThan(PHASH_MAX_DISTANCE);
  });

  it('flags dark and blurry photos', async () => {
    const sharpPhoto = await testPhoto(1);
    expect(await qualityOf(sharpPhoto)).toEqual([]);
    const dark = await sharp(sharpPhoto).modulate({ brightness: 0.15 }).jpeg().toBuffer();
    expect(await qualityOf(dark)).toContain('too-dark');
    const blurry = await sharp(sharpPhoto).resize(1568).blur(8).jpeg().toBuffer();
    expect(await qualityOf(blurry)).toContain('too-blurry');
  });

  it('rejects data that is not an image', async () => {
    await expect(processPhoto(Buffer.from('not a photo'))).rejects.toThrow(/cannot be decoded/);
  });
});

describe('hammingDistance', () => {
  it('counts differing bits across the sign bit', () => {
    expect(hammingDistance(0n, 0n)).toBe(0);
    expect(hammingDistance(-1n, 0n)).toBe(64);
    expect(hammingDistance(0b1011n, 0b0001n)).toBe(2);
  });
});

describe('retryDelay', () => {
  it('follows the ~30 minute schedule', () => {
    expect([1, 2, 3, 4].map((n) => retryDelay(n))).toEqual(RETRY_DELAYS_MS);
    expect(RETRY_DELAYS_MS.reduce((a, b) => a + b, 0) / 60_000).toBeCloseTo(30, 0);
  });
  it('waits at least as long as the provider asks', () => {
    const e = new ModelError('rate-limit', '429', { retryAfterMs: 600_000 });
    expect(retryDelay(1, e)).toBe(600_000);
  });
});
