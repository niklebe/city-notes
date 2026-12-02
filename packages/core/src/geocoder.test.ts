// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// The adapter against answers recorded from nominatim.openstreetmap.org on 2026-12-02. Nothing
// here calls the service.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  createGeocoder,
  GeocoderError,
  GeocoderRateLimitError,
  REQUEST_SPACING_MS,
} from './geocoder';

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

  it('takes Neighbourhood from `neighbourhood` and Quarter from `suburb`', async () => {
    const piraeus = await setup(pair('piraeus')).geocoder.reverse(23.65094, 37.94096);
    expect(piraeus.neighbourhood).toEqual({ local: 'Προφήτης Ηλίας', latin: 'Profitis Ilias' });
    expect(piraeus.quarter).toBeNull();
    const kifisia = await setup(pair('kifisia')).geocoder.reverse(23.8111, 38.0742);
    expect(kifisia.quarter).toEqual({ local: 'Κηφισιά', latin: 'Kifissia' });
    expect(kifisia).toMatchObject({
      roadLocal: 'Σολωμού',
      roadLatin: 'Solomou',
      houseNumber: null,
    });
  });

  it('prefers a Latin English road, and falls back to pedestrian then square', async () => {
    const base = recorded('trikoupi.el');
    const answer = (address: object) => ({ body: { ...base, address } });
    const named = await setup([
      answer({ pedestrian: 'Ερμού', square: 'Πλατεία' }),
      answer({ pedestrian: 'Ermou Street' }),
    ]).geocoder.reverse(23.7347, 37.9879);
    expect(named).toMatchObject({ roadLocal: 'Ερμού', roadLatin: 'Ermou Street' });
    const square = await setup([answer({ square: 'Πλατεία Κοτζιά' }), answer({})]).geocoder.reverse(
      23.7347,
      37.9879,
    );
    expect(square).toMatchObject({ roadLocal: 'Πλατεία Κοτζιά', roadLatin: 'Plateia Kotzia' });
  });

  it('keeps a house number only within 40 m, and the street at any distance', async () => {
    const { lat, lon } = recorded('trikoupi.el');
    // 0.00035° of latitude is about 39 m, 0.0008° about 89 m.
    const near = await setup(pair('trikoupi')).geocoder.reverse(Number(lon), Number(lat) + 0.00035);
    expect(near.houseNumber).toBe('16');
    const far = await setup(pair('trikoupi')).geocoder.reverse(Number(lon), Number(lat) + 0.0008);
    expect(far).toMatchObject({ roadLocal: 'Τοσίτσα', houseNumber: null });
  });

  it('treats "Unable to geocode" as a completed lookup with no address, asking once', async () => {
    const { geocoder, calls } = setup([{ body: recorded('nowhere.el') }]);
    expect(await geocoder.reverse(0, 0)).toMatchObject({
      roadLocal: null,
      roadLatin: null,
      houseNumber: null,
      postcode: null,
      quarter: null,
      neighbourhood: null,
    });
    expect(calls).toHaveLength(1);
  });

  it.each([
    ['a server error', { body: 'Bad gateway', status: 502 }],
    ['a refusal', { body: {}, status: 403 }],
    ['a body that is not JSON', { body: '<html>' }],
    ['an unknown shape', { body: { hello: 'there' } }],
    ['another error', { body: { error: 'Internal error' } }],
  ])('throws on %s', async (_what, answer) => {
    await expect(setup([answer]).geocoder.reverse(23.7, 37.9)).rejects.toThrow(GeocoderError);
  });

  it('tells a rate limit apart', async () => {
    await expect(setup([{ body: '', status: 429 }]).geocoder.reverse(23.7, 37.9)).rejects.toThrow(
      GeocoderRateLimitError,
    );
  });

  it('asks in Greek then English, identifying the application', async () => {
    const { geocoder, calls } = setup(pair('trikoupi'), 'https://geo.test/nominatim');
    await geocoder.reverse(23.7347, 37.9879);
    expect(calls.map((c) => c.url.searchParams.get('accept-language'))).toEqual(['el', 'en']);
    expect(calls[0]!.url.pathname).toBe('/nominatim/reverse');
    expect(Object.fromEntries(calls[0]!.url.searchParams)).toMatchObject({
      format: 'jsonv2',
      zoom: '18',
      layer: 'address',
      addressdetails: '1',
      lat: '37.9879',
      lon: '23.7347',
    });
    expect(calls.map((c) => c.headers['User-Agent'])).toEqual(['test-agent/1.0', 'test-agent/1.0']);
  });

  it('spaces every request, within a lookup and between lookups', async () => {
    const { geocoder, calls } = setup([...pair('trikoupi'), ...pair('piraeus')]);
    await geocoder.reverse(23.7347, 37.9879);
    await geocoder.reverse(23.65094, 37.94096);
    expect(calls.map((c) => c.at)).toEqual([0, 1, 2, 3].map((n) => n * REQUEST_SPACING_MS));
    expect(REQUEST_SPACING_MS).toBeGreaterThanOrEqual(1100);
  });
});

describe('the local language of a city', () => {
  const at = [23.7347, 37.9879] as const;
  const answer = (address: object) => ({ body: { ...recorded('trikoupi.el'), address } });

  it('asks once when the local answer is already Latin, and uses it as both forms', async () => {
    const { geocoder, calls } = setup(
      [answer({ road: 'Rue de la Régence', suburb: 'Sablon' })],
      undefined,
      'fr',
    );
    expect(await geocoder.reverse(...at)).toMatchObject({
      roadLocal: 'Rue de la Régence',
      roadLatin: 'Rue de la Régence',
      quarter: { local: 'Sablon', latin: 'Sablon' },
      raw: { en: null },
    });
    expect(calls.map((c) => c.url.searchParams.get('accept-language'))).toEqual(['fr']);
  });

  it('asks in English for another script, leaving the Latin form empty without transliteration', async () => {
    const { geocoder, calls } = setup(
      [
        answer({ road: 'ถนนสุขุมวิท', neighbourhood: 'คลองเตย' }),
        answer({ road: 'Sukhumvit Road', neighbourhood: 'คลองเตย' }),
      ],
      undefined,
      'th',
    );
    expect(await geocoder.reverse(...at)).toMatchObject({
      roadLocal: 'ถนนสุขุมวิท',
      roadLatin: 'Sukhumvit Road',
      neighbourhood: { local: 'คลองเตย', latin: null },
    });
    expect(calls.map((c) => c.url.searchParams.get('accept-language'))).toEqual(['th', 'en']);
  });
});
