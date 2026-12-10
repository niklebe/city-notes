// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
import { describe, expect, it } from 'vitest';
import { EMPTY_FILTERS, parseFilters, toQueryString, type Filters } from './filters';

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

  it('drops unknown or malformed values', () => {
    const f = parseFilters(
      new URLSearchParams(
        'category=nope&severity=meh&attr=x&nbhd=../etc&from=2026-02-30&to=yesterday&bbox=1,2,3&q=%20%20',
      ),
    );
    expect(f).toEqual(EMPTY_FILTERS);
  });
});
