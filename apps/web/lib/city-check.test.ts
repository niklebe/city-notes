// @feature City Configuration (city-configuration)
import { afterEach, describe, expect, it, vi } from 'vitest';
import { register } from '../instrumentation';

afterEach(() => vi.unstubAllEnvs());

describe('start-up', () => {
  it('stops when CITY is not the city the app was built for, naming both', async () => {
    vi.stubEnv('NEXT_RUNTIME', 'nodejs');
    vi.stubEnv('BUILT_CITY', 'athens');
    vi.stubEnv('CITY', 'springfield');
    await expect(register()).rejects.toThrow(/CITY is "springfield".*built for "athens"/);
  });
});
