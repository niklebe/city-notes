// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
import { describe, expect, it } from 'vitest';
import {
  activeFilterCount,
  EMPTY_FILTERS,
  parseFilters,
  parseOrder,
  serializeFilters,
  toQueryString,
  type Filters,
} from './filters';

describe('filters in the URL', () => {
  const full: Filters = {
    category: ['pothole', 'bad-parking'],
    origin: ['municipal-made'],
    severity: ['dangerous'],
    ridiculousness: ['legendary'],
    attributes: ['on-sidewalk', 'vehicle-involved'],
    municipality: ['pireas'],
    district: ['dk-1'],
    quarter: ['kolonaki'],
    neighbourhood: ['exarcheia', 'plaka'],
    from: '2026-01-01',
    to: '2026-06-30',
    q: 'λακούβα, μεγάλη',
    bbox: [23.71, 37.96, 23.75, 37.99],
  };

  it('round-trips every filter', () => {
    const qs = toQueryString(full);
    expect(parseFilters(new URLSearchParams(qs))).toEqual({
      ...full,
      // canonical order follows the Taxonomy
      category: ['pothole', 'bad-parking'],
    });
  });

  it('encodes canonically: Taxonomy order, no duplicates, default order left out', () => {
    const f = parseFilters(
      new URLSearchParams('severity=dangerous,nuisance&severity=nuisance&category=other,pothole'),
    );
    expect(f.severity).toEqual(['nuisance', 'dangerous']);
    expect(f.category).toEqual(['pothole', 'other']);
    expect(serializeFilters(f, 'ridiculousness').toString()).toBe(
      'category=pothole%2Cother&severity=nuisance%2Cdangerous',
    );
  });

  it('accepts repeated params from a plain HTML form and Next.js searchParams records', () => {
    expect(parseFilters({ origin: ['neglect', 'misuse'], nbhd: 'exarcheia' })).toMatchObject({
      origin: ['neglect', 'misuse'],
      neighbourhood: ['exarcheia'],
    });
  });

  it('encodes the four place levels under short names', () => {
    const f = parseFilters(
      new URLSearchParams('nbhd=plaka&quarter=kolonaki,kolonaki&muni=pireas&district=dk-46050101'),
    );
    expect(f).toMatchObject({
      municipality: ['pireas'],
      district: ['dk-46050101'],
      quarter: ['kolonaki'],
      neighbourhood: ['plaka'],
    });
    expect(serializeFilters(f).toString()).toBe(
      'muni=pireas&district=dk-46050101&quarter=kolonaki&nbhd=plaka',
    );
    expect(activeFilterCount(f)).toBe(4);
    expect(parseFilters({ muni: ['pireas', '../x'], quarter: 'A B' })).toMatchObject({
      municipality: ['pireas'],
      quarter: [],
    });
  });

  it('drops unknown or malformed values', () => {
    const f = parseFilters(
      new URLSearchParams(
        'category=nope&severity=meh&attr=x&nbhd=../etc&from=2026-02-30&to=yesterday&bbox=1,2,3&q=%20%20',
      ),
    );
    expect(f).toEqual(EMPTY_FILTERS);
  });

  it('swaps a reversed date range and rejects an inverted bbox', () => {
    const f = parseFilters(new URLSearchParams('from=2026-05-01&to=2026-01-01&bbox=24,38,23,37'));
    expect(f).toMatchObject({ from: '2026-01-01', to: '2026-05-01' });
    expect(f.bbox).toBeUndefined();
  });

  it('caps the search text and collapses whitespace', () => {
    const f = parseFilters(new URLSearchParams({ q: `  a   b ${'x'.repeat(200)}` }));
    expect(f.q!.startsWith('a b x')).toBe(true);
    expect(f.q!.length).toBe(100);
  });

  it('counts active content filters', () => {
    expect(activeFilterCount(full)).toBe(14);
    expect(activeFilterCount(EMPTY_FILTERS)).toBe(0);
  });
});

describe('wall order', () => {
  it('defaults to Ridiculousness, or relevance when searching', () => {
    expect(parseOrder(new URLSearchParams(), EMPTY_FILTERS)).toBe('ridiculousness');
    expect(parseOrder(new URLSearchParams(), { ...EMPTY_FILTERS, q: 'x' })).toBe('relevance');
    expect(parseOrder(new URLSearchParams('sort=newest'), EMPTY_FILTERS)).toBe('newest');
    expect(parseOrder(new URLSearchParams('sort=relevance'), EMPTY_FILTERS)).toBe('ridiculousness');
    expect(parseOrder(new URLSearchParams('sort=bogus'), EMPTY_FILTERS)).toBe('ridiculousness');
  });
});
