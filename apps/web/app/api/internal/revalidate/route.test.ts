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

  it('refuses a caller without the secret', async () => {
    for (const header of [undefined, 'Bearer nope', SECRET]) {
      const res = await call(header);
      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.headers.get('cache-control')).toBe('private, no-store');
    }
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
