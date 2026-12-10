// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// The adapter against answers recorded from nominatim.openstreetmap.org on 2026-12-02. Nothing
// here calls the service.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { createGeocoder, GeocoderError, REQUEST_SPACING_MS } from './geocoder';

const recorded = (name: string) =>
  JSON.parse(
    readFileSync(path.join(import.meta.dirname, `__fixtures__/nominatim/${name}.json`), 'utf8'),
  );

function setup(
  answers: Array<{ body: unknown; status?: number }>,
  baseUrl = 'https://geo.test',
  localLanguage = 'el',
) {
  let clock = 0;
  const calls: Array<{ url: URL; headers: Record<string, string>; at: number }> = [];
  const fetchImpl = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({
      url: url as URL,
      headers: init!.headers as Record<string, string>,
      at: clock,
    });
    const next = answers.shift()!;
    const body = typeof next.body === 'string' ? next.body : JSON.stringify(next.body);
    return new Response(body, { status: next.status ?? 200 });
  });
  const geocoder = createGeocoder({
    baseUrl,
    userAgent: 'test-agent/1.0',
    localLanguage,
    fetch: fetchImpl as typeof fetch,
    now: () => clock,
    sleep: async (ms) => void (clock += ms),
  });
  return { geocoder, calls };
}

const pair = (name: string) => [{ body: recorded(`${name}.el`) }, { body: recorded(`${name}.en`) }];

describe('reverse geocoding', () => {
  it('maps street, house number, postcode and area names, transliterating Greek', async () => {
    const { geocoder } = setup(pair('trikoupi'));
    const a = await geocoder.reverse(23.7347, 37.9879);
    expect(a).toMatchObject({
      roadLocal: 'Τοσίτσα',
      // The English answer keeps the road in Greek.
      roadLatin: 'Tositsa',
      houseNumber: '16',
      postcode: '106 83',
      quarter: { local: 'Εξάρχεια', latin: 'Exarcheia' },
      neighbourhood: null,
    });
    expect(a.raw).toEqual({ local: recorded('trikoupi.el'), en: recorded('trikoupi.en') });
  });

  it('throws on a server error', async () => {
    const answer = { body: 'Bad gateway', status: 502 };
    await expect(setup([answer]).geocoder.reverse(23.7, 37.9)).rejects.toThrow(GeocoderError);
  });

  it('spaces every request, within a lookup and between lookups', async () => {
    const { geocoder, calls } = setup([...pair('trikoupi'), ...pair('piraeus')]);
    await geocoder.reverse(23.7347, 37.9879);
    await geocoder.reverse(23.65094, 37.94096);
    expect(calls.map((c) => c.at)).toEqual([0, 1, 2, 3].map((n) => n * REQUEST_SPACING_MS));
    expect(REQUEST_SPACING_MS).toBeGreaterThanOrEqual(1100);
  });
});
