// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
import type { PublicCityNote } from '@city-notes/core/browse/queries';
import { describe, expect, it } from 'vitest';
import { addressLine, notePlaces, placeName } from './places';

const note = {
  neighbourhoodSlug: null,
  neighbourhoodNames: null,
  quarterSlug: null,
  quarterNames: null,
  districtSlug: null,
  districtNames: null,
  municipalitySlug: 'pireas',
  municipalityNames: { el: 'ΠΕΙΡΑΙΩΣ', en: 'Pireas' },
  addressRoadLocal: 'Σολωμού',
  addressRoadLatin: 'Solomou',
  addressHouseNumber: null,
  addressPostcode: '185 35',
} as unknown as PublicCityNote;

describe('place names', () => {
  it('shows the most local place known', () => {
    expect(placeName('en', note)).toBe('Pireas');
    const withQuarter = { ...note, quarterNames: { el: 'Καστέλλα', en: 'Kastella' } };
    expect(placeName('el', withQuarter)).toBe('Καστέλλα');
    expect(placeName('en', { ...withQuarter, neighbourhoodNames: { en: 'Zea' } })).toBe('Zea');
  });

  it('lists only the levels a City Note has', () => {
    expect(notePlaces('en', note)).toEqual([
      { level: 'municipality', slug: 'pireas', name: 'Pireas' },
    ]);
  });

  it('writes the address, leaving out what is unknown', () => {
    expect(addressLine('en', note)).toBe('Solomou, 185 35');
    expect(addressLine('el', { ...note, addressHouseNumber: '5' })).toBe('Σολωμού 5, 185 35');
    expect(addressLine('en', { ...note, addressRoadLocal: null, addressRoadLatin: null })).toBe('');
  });

  it('shows the local script in the local language and Latin otherwise, each falling back', () => {
    expect(addressLine('fr', note, 'el')).toBe('Solomou, 185 35');
    expect(addressLine('en', { ...note, addressRoadLatin: null })).toBe('Σολωμού, 185 35');
    expect(addressLine('el', { ...note, addressRoadLocal: null })).toBe('Solomou, 185 35');
  });
});
