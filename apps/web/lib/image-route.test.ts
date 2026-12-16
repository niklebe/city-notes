// @feature Map And List Browsing (browse-map-and-list)
// @feature Platform Infrastructure (platform-infrastructure)
import { Readable } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { serveVariant } from './image-route';

const ID = '0b9c1f6e-2f0a-4c55-9d64-3c8a8e7f1a22';

function fakeStorage(objects: Record<string, string>) {
  const asked: string[] = [];
  return {
    asked,
    async get(key: string) {
      asked.push(key);
      const v = objects[key];
      return v === undefined
        ? null
        : { body: Readable.from([Buffer.from(v)]), contentLength: v.length };
    },
  };
}

const publicNote = { isPublic: async () => true, isOwner: async () => false };

describe('serveVariant', () => {
  it('serves a variant with the immutable cache header', async () => {
    const s = fakeStorage({ [`notes/${ID}/w320.webp`]: 'webp-bytes' });
    const res = await serveVariant(s, ID, '320.webp', publicNote);
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    expect(res.headers.get('content-type')).toBe('image/webp');
    expect(await res.text()).toBe('webp-bytes');
  });

  it('returns 404 for an original, without touching storage', async () => {
    const s = fakeStorage({ [`notes/${ID}/original.jpg`]: 'secret' });
    for (const f of ['original.jpg', 'analysis.jpg']) {
      const res = await serveVariant(s, ID, f, publicNote);
      expect(res.status).toBe(404);
      expect(res.headers.get('cache-control')).not.toContain('immutable');
    }
    expect(s.asked).toEqual([]);
  });
});
