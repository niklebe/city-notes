// @feature City Configuration (city-configuration)
// @feature Legal Notices (legal-notices)
// City Entries that exist only in tests, to show that nothing depends on the shipped one.
import { resolveCity, type City, type CityConfig } from '../city';
import rootConfig from '../../../../cities.config';

type Entry = CityConfig['cities'][string];

/** An English-only city on the other side of the world, without place boundaries. */
export const SPRINGFIELD: Entry = {
  siteName: { en: 'Ridiculous Springfield' },
  shortName: 'Springfield',
  languages: ['en'],
  defaultLanguage: 'en',
  localLanguage: 'en',
  timeZone: 'America/Chicago',
  area: { bbox: { minLon: -89.8, minLat: 39.7, maxLon: -89.5, maxLat: 39.9 } },
  map: { center: [-89.65, 39.8], zoom: 12, pinStart: [-89.65, 39.8] },
  text: {
    tagline: { en: 'Everyday infrastructure absurdities of Springfield.' },
    cityName: { en: 'Springfield' },
    outOfArea: { en: 'Outside Springfield' },
    outOfAreaWarning: { en: 'This point is outside Springfield. You can still save.' },
    timeZoneNote: { en: '(Springfield time)' },
  },
  analysis: { areaName: 'Springfield, Illinois' },
  legal: {
    controller: 'Springfield Test Operator',
    contactEmail: 'contact@example.org',
    authority: {
      name: { en: 'Example Data Protection Authority' },
      url: 'https://example.org/dpa',
    },
  },
};

export const fixtureConfig = (entry: Entry = SPRINGFIELD): CityConfig => ({
  languages: rootConfig.languages,
  cities: { springfield: entry },
});

export function fixtureCity(entry: Entry = SPRINGFIELD): City {
  return resolveCity('springfield', fixtureConfig(entry));
}

export const athens = (): City => resolveCity('athens', rootConfig);
