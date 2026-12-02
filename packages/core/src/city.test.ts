// @feature City Configuration (city-configuration)
import { describe, expect, it } from 'vitest';
import { cityIds, resolveCity } from './city';
import { fixtureCity, fixtureConfig, SPRINGFIELD } from './testing/cities';

describe('resolveCity', () => {
  it.each(cityIds())('accepts the shipped City Entry "%s"', (id) => {
    expect(resolveCity(id).id).toBe(id);
  });

  it('reads the Athens entry', () => {
    const athens = resolveCity('athens');
    expect(athens.siteName).toBe('Ridiculous Athens');
    expect(athens.text.tagline.en).toContain('Athens and Attica');
    expect(athens.analysis.areaName).toBe('Athens and Attica');
    expect(Object.keys(athens.languageDefs).sort()).toEqual(['el', 'en']);
  });

  it('never assumes a city', () => {
    expect(() => resolveCity(undefined)).toThrow(/CITY is not set; known cities: .*athens/);
  });

  it('refuses an unknown id, listing the known ones', () => {
    expect(() => resolveCity('atlantis')).toThrow(
      /CITY: unknown city "atlantis"; known cities: .*athens/,
    );
  });

  it('accepts a city with other languages than the shipped one', () => {
    const city = fixtureCity();
    expect(city.languages).toEqual(['en']);
    expect(city.languageDefs.en?.searchConfig).toBe('english');
  });

  it('names the entry, the language and the missing value of a missing translation', () => {
    const config = fixtureConfig({ ...SPRINGFIELD, languages: ['en', 'el'] });
    expect(() => resolveCity('springfield', config)).toThrow(
      /Invalid City Entry "springfield":[\s\S]*text\.tagline: missing in "el"/,
    );
  });

  it('refuses a language without Category and Attribute names', () => {
    const config = fixtureConfig({ ...SPRINGFIELD, languages: ['en', 'fr'] });
    config.languages = { ...config.languages, fr: config.languages.en! };
    expect(() => resolveCity('springfield', config)).toThrow(
      /Category name of "pothole": missing in "fr"[\s\S]*Attribute name of "on-sidewalk": missing in "fr"/,
    );
  });

  it('refuses a default language outside the list', () => {
    const config = fixtureConfig({ ...SPRINGFIELD, defaultLanguage: 'el' });
    expect(() => resolveCity('springfield', config)).toThrow(/defaultLanguage: "el"/);
  });

  it('wants a credit for boundaries', () => {
    const config = fixtureConfig({ ...SPRINGFIELD, places: { dir: 'cities/springfield/places' } });
    expect(() => resolveCity('springfield', config)).toThrow(/placesCredit/);
  });
});
