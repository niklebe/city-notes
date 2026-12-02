// @feature Map And List Browsing (browse-map-and-list)
// The image route on a production build: config headers must not make a 404 immutable.
import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { createStorage, originalKey, variantKey } from '@city-notes/core/storage';
import { envExample } from '../playwright.config';

const storage = createStorage({ ...envExample, S3_FORCE_PATH_STYLE: true } as never);

test('variants are immutable; originals and missing variants are 404 and not immutable', async ({
  request,
}) => {
  const id = randomUUID();
  await storage.put(variantKey(id, 320), Buffer.from('RIFF....WEBP'), 'image/webp');
  await storage.put(originalKey(id, 'jpg'), Buffer.from('secret original'), 'image/jpeg');

  const ok = await request.get(`/img/${id}/320.webp`);
  expect(ok.status()).toBe(200);
  expect(ok.headers()['cache-control']).toBe('public, max-age=31536000, immutable');
  expect(ok.headers()['content-type']).toBe('image/webp');

  for (const path of [
    `/img/${id}/original.jpg`,
    `/img/${id}/800.webp`,
    `/img/${id}/../original.jpg`,
  ]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(404);
    expect(res.headers()['cache-control'] ?? '', path).not.toContain('immutable');
  }
});
