// @feature City Configuration (city-configuration)
// A shipped city's Site Languages each need a complete language pack: interface catalogues here,
// Category, Origin and Attribute names in core (resolveCity refuses an entry without them).
import { cityIds, missingLabels, resolveCity } from '@city-notes/core/city';
import { describe, expect, it } from 'vitest';
import { CATALOGUE_LANGUAGES } from './index';
import { OWNER_CATALOGUE_LANGUAGES } from './owner';

describe.each(cityIds())('language packs of the "%s" city', (id) => {
  const { languages } = resolveCity(id);

  it.each(languages)('has all of "%s"', (language) => {
    expect(missingLabels(language)).toEqual([]);
    expect(CATALOGUE_LANGUAGES).toContain(language);
    expect(OWNER_CATALOGUE_LANGUAGES).toContain(language);
  });
});
