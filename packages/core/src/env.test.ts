// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Configuration (city-configuration)
import { describe, expect, it } from 'vitest';
import { commonEnvSchema, parseEnv, webEnvSchema } from './env';

const common = {
  CITY: 'athens',
  DATABASE_URL: 'postgres://city_notes:city_notes@localhost:5432/city_notes',
  REDIS_URL: 'redis://localhost:6379',
  S3_ENDPOINT: 'http://localhost:9000',
  S3_REGION: 'fsn1',
  S3_ACCESS_KEY_ID: 'k',
  S3_SECRET_ACCESS_KEY: 's',
  S3_BUCKET_PHOTOS: 'city-notes-photos',
  REVALIDATE_SECRET: 'x'.repeat(32),
};

describe('parseEnv', () => {
  it('requires a known CITY, naming it and the known ones', () => {
    const { CITY: _omit, ...rest } = common;
    expect(() => parseEnv(commonEnvSchema, rest)).toThrow(/CITY: .*known cities: .*athens/);
    expect(() => parseEnv(commonEnvSchema, { ...common, CITY: 'atlantis' })).toThrow(
      /CITY: unknown city; known cities: .*athens/,
    );
  });

  it('rejects a short authentication secret', () => {
    expect(() =>
      parseEnv(webEnvSchema, {
        ...common,
        BETTER_AUTH_SECRET: 'short',
        TURNSTILE_SECRET_KEY: 't',
        NEXT_PUBLIC_TURNSTILE_SITE_KEY: 't',
        IP_HASH_SALT: 'y'.repeat(16),
      }),
    ).toThrow(/BETTER_AUTH_SECRET/);
  });
});
