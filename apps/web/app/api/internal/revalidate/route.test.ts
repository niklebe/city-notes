// @feature City Note Analysis (city-note-analysis)
// @feature Platform Infrastructure (platform-infrastructure)
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';

const SECRET = 'Zm9vYmFy+/'.repeat(4) + '==';
const revalidateTag = vi.hoisted(() => vi.fn());
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidateTag }));
vi.mock('@/lib/env', () => ({ serverEnv: () => ({ REVALIDATE_SECRET: SECRET }) }));

const call = (authorization: string | undefined, body: unknown = { tags: ['city-notes'] }) =>
  POST(
    new Request('http://web:3000/api/internal/revalidate', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(authorization && { authorization }) },
      body: JSON.stringify(body),
    }),
  );

describe('POST /api/internal/revalidate', () => {
  beforeEach(() => revalidateTag.mockClear());

  it.each([
    ['no header', undefined, 401],
    ['a wrong secret', 'Bearer nope', 401],
    ['a longer secret', `Bearer ${SECRET}x`, 400],
    ['another scheme', `Basic ${SECRET}`, 400],
    ['the bare secret', SECRET, 400],
  ])('refuses %s', async (_, header, status) => {
    const res = await call(header);
    expect(res.status).toBe(status);
    expect(res.headers.get('cache-control')).toBe('private, no-store');
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('rejects unknown tags', async () => {
    expect((await call(`Bearer ${SECRET}`, { tags: ['everything'] })).status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('drops each tag once', async () => {
    const res = await call(`Bearer ${SECRET}`, { tags: ['city-notes', 'city-notes'] });
    expect(res.status).toBe(204);
    expect(res.headers.get('cache-control')).toBe('private, no-store');
    expect(revalidateTag.mock.calls).toEqual([['city-notes', { expire: 0 }]]);
  });
});
