// @feature City Note Places (city-note-places)
import type { PublicCityNote } from '@city-notes/core/browse/queries';
import { describe, expect, it } from 'vitest';
import { addressLine, notePlaces, placeName } from './places';

const note = {
  neighbourhoodSlug: null,
  neighbourhoodNameEl: null,
  neighbourhoodNameEn: null,
  quarterSlug: null,
  quarterNameEl: null,
  quarterNameEn: null,
  districtSlug: null,
  districtNameEl: null,
  districtNameEn: null,
  municipalitySlug: 'pireas',
  municipalityNameEl: 'ΠΕΙΡΑΙΩΣ',
  municipalityNameEn: 'Pireas',
  addressRoadEl: 'Σολωμού',
  addressRoadEn: 'Solomou',
  addressHouseNumber: null,
  addressPostcode: '185 35',
} as PublicCityNote;

describe('place names', () => {
  it('shows the most local place known', () => {
    expect(placeName('en', note)).toBe('Pireas');
    const withQuarter = { ...note, quarterNameEl: 'Καστέλλα', quarterNameEn: 'Kastella' };
    expect(placeName('el', withQuarter)).toBe('Καστέλλα');
    expect(placeName('en', { ...withQuarter, neighbourhoodNameEn: 'Zea' })).toBe('Zea');
  });

  it('lists only the levels a City Note has', () => {
    expect(notePlaces('en', note)).toEqual([
      { level: 'municipality', slug: 'pireas', name: 'Pireas' },
    ]);
  });

  it('writes the address, leaving out what is unknown', () => {
    expect(addressLine('en', note)).toBe('Solomou, 185 35');
    expect(addressLine('el', { ...note, addressHouseNumber: '5' })).toBe('Σολωμού 5, 185 35');
    expect(addressLine('en', { ...note, addressRoadEl: null, addressRoadEn: null })).toBe('');
  });
});
