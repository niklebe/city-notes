// @feature City Note Analysis (city-note-analysis)
import { describe, expect, it } from 'vitest';
import { createRevalidateClient, parseRevalidateRequest, REVALIDATE_PATH } from './revalidate';

const SECRET = 'x'.repeat(32);
const ID = '0b9c1f6e-2f0a-4c55-9d64-3c8a8e7f1a22';

describe('parseRevalidateRequest', () => {
  it('accepts the list tag and City Note tags with the right secret', () => {
    expect(
      parseRevalidateRequest(
        `Bearer ${SECRET}`,
        { tags: ['city-notes', `city-note-${ID}`, 'city-notes'] },
        SECRET,
      ),
    ).toEqual({ ok: true, tags: ['city-notes', `city-note-${ID}`] });
  });
  it('rejects a missing or wrong secret', () => {
    expect(parseRevalidateRequest(null, { tags: ['city-notes'] }, SECRET)).toMatchObject({
      status: 401,
    });
    expect(parseRevalidateRequest('Bearer nope', { tags: ['city-notes'] }, SECRET)).toMatchObject({
      status: 401,
    });
  });
  it('rejects unknown tags', () => {
    expect(
      parseRevalidateRequest(`Bearer ${SECRET}`, { tags: ['everything'] }, SECRET),
    ).toMatchObject({ status: 400 });
    expect(parseRevalidateRequest(`Bearer ${SECRET}`, { tags: [] }, SECRET)).toMatchObject({
      status: 400,
    });
  });
});

describe('createRevalidateClient', () => {
  it('posts the tags with the bearer secret and throws on failure', async () => {
    const seen: { url: string; init: RequestInit }[] = [];
    const ok = createRevalidateClient('http://web:3000', SECRET, async (url, init) => {
      seen.push({ url: String(url), init: init! });
      return new Response(null, { status: 204 });
    });
    await ok(['city-notes']);
    expect(seen[0]!.url).toBe(`http://web:3000${REVALIDATE_PATH}`);
    expect(new Headers(seen[0]!.init.headers).get('authorization')).toBe(`Bearer ${SECRET}`);
    const bad = createRevalidateClient(
      'http://web:3000',
      SECRET,
      async () => new Response(null, { status: 401 }),
    );
    await expect(bad(['city-notes'])).rejects.toThrow('401');
  });
});
