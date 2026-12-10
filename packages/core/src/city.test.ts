// @feature City Configuration (city-configuration)
import { describe, expect, it } from 'vitest';
import { resolveCity } from './city';
import { fixtureConfig, SPRINGFIELD } from './testing/cities';

describe('resolveCity', () => {
  it('names the entry, the language and the missing value of a missing translation', () => {
    const config = fixtureConfig({ ...SPRINGFIELD, languages: ['en', 'el'] });
    expect(() => resolveCity('springfield', config)).toThrow(
      /Invalid City Entry "springfield":[\s\S]*text\.tagline: missing in "el"/,
    );
  });
});
