// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Configuration (city-configuration)
import { describe, expect, it } from 'vitest';
import { commonEnvSchema, EnvError, parseEnv, webEnvSchema, workerEnvSchema } from './env';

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
  it('throws at startup when DATABASE_URL is missing', () => {
    const { DATABASE_URL: _omit, ...rest } = common;
    expect(() => parseEnv(commonEnvSchema, rest)).toThrow(EnvError);
    expect(() => parseEnv(commonEnvSchema, rest)).toThrow(/DATABASE_URL/);
  });

  it('requires a known CITY, naming it and the known ones', () => {
    const { CITY: _omit, ...rest } = common;
    expect(() => parseEnv(commonEnvSchema, rest)).toThrow(/CITY: .*known cities: .*athens/);
    expect(() => parseEnv(commonEnvSchema, { ...common, CITY: 'atlantis' })).toThrow(
      /CITY: unknown city; known cities: .*athens/,
    );
  });

  it('treats an empty value as missing', () => {
    expect(() => parseEnv(commonEnvSchema, { ...common, DATABASE_URL: '' })).toThrow(
      /DATABASE_URL/,
    );
  });

  it('applies defaults for the worker', () => {
    const env = parseEnv(workerEnvSchema, {
      ...common,
      ANTHROPIC_API_KEY: 'a',
      JEV_API_KEY: 'j',
      WEB_INTERNAL_URL: 'http://web:3000',
    });
    expect(env.L1_MODEL).toBe('typesafe/jev-1.14');
    expect(env.L2_MODEL).toBe('claude-sonnet-5-5');
    expect(env.L1_HIGH_CONFIDENCE).toBe(0.85);
    expect(env.WORKER_CONCURRENCY).toBe(2);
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

  it('rejects a revalidation secret that cannot be a bearer token', () => {
    expect(() =>
      parseEnv(commonEnvSchema, { ...common, REVALIDATE_SECRET: `${'x'.repeat(32)} !` }),
    ).toThrow(/REVALIDATE_SECRET/);
  });
});
