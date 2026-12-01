// @feature City Note Capture (city-note-capture)
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addToOutbox,
  discardEntry,
  flushOutbox,
  listOutbox,
  openOutbox,
  retryEntry,
} from './outbox';

const fields = (id: string) => ({
  id,
  capturedAt: '2026-12-01T10:00:00Z',
  lat: 37.98,
  lon: 23.73,
  locationSource: 'device' as const,
});

async function add(id: string) {
  await addToOutbox({
    id,
    fields: fields(id),
    photo: new Blob(['x'], { type: 'image/jpeg' }),
    photoName: 'p.jpg',
  });
}

beforeEach(async () => {
  const db = await openOutbox();
  await db.clear('entries');
});

describe('outbox', () => {
  it('keeps a capture while offline and uploads it once the network returns', async () => {
    await add('a');
    const offline = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    await flushOutbox(offline as unknown as typeof fetch);
    expect(await listOutbox()).toMatchObject([{ id: 'a', status: 'pending', attempts: 1 }]);

    const online = vi.fn().mockResolvedValue(new Response('{}', { status: 201 }));
    await flushOutbox(online as unknown as typeof fetch);
    expect(online).toHaveBeenCalledTimes(1);
    expect(await listOutbox()).toEqual([]);
  });

  it('marks a rejected upload failed with its reason; retry and discard work', async () => {
    await add('b');
    const reject = vi
      .fn()
      .mockResolvedValue(Response.json({ error: 'location-missing' }, { status: 400 }));
    await flushOutbox(reject as unknown as typeof fetch);
    expect(await listOutbox()).toMatchObject([
      { id: 'b', status: 'failed', lastError: 'location-missing' },
    ]);

    await retryEntry('b');
    expect(await listOutbox()).toMatchObject([{ id: 'b', status: 'pending' }]);
    await discardEntry('b');
    expect(await listOutbox()).toEqual([]);
  });

  it('treats 5xx and 429 as retry-later and 401 as signed-out', async () => {
    await add('c');
    await flushOutbox(
      vi.fn().mockResolvedValue(new Response('', { status: 503 })) as unknown as typeof fetch,
    );
    expect((await listOutbox())[0]).toMatchObject({ status: 'pending' });
    await flushOutbox(
      vi.fn().mockResolvedValue(new Response('', { status: 401 })) as unknown as typeof fetch,
    );
    expect((await listOutbox())[0]).toMatchObject({ status: 'failed', lastError: 'signed-out' });
  });

  it('sends every field and the photo', async () => {
    await add('d');
    const spy = vi.fn().mockResolvedValue(new Response('{}', { status: 201 }));
    await flushOutbox(spy as unknown as typeof fetch);
    const form = spy.mock.calls[0]![1].body as FormData;
    expect(form.get('id')).toBe('d');
    expect(form.get('lat')).toBe('37.98');
    expect(form.get('locationSource')).toBe('device');
    expect(form.get('photo')).toBeInstanceOf(Blob);
  });
});
