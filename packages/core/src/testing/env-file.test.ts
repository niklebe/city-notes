// @feature Platform Infrastructure (platform-infrastructure)
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { readHostEnv, toHostEnv } from './env-file';

describe('toHostEnv', () => {
  it('points the four compose services at their published ports', () => {
    const env = toHostEnv(
      [
        'DATABASE_URL=postgres://city_notes:city_notes@postgres:5432/city_notes',
        'REDIS_URL=redis://redis:6379',
        'S3_ENDPOINT=http://s3:9000',
        'WEB_INTERNAL_URL=http://web:3000',
      ].join('\n'),
      {},
    );
    expect(env).toEqual({
      DATABASE_URL: 'postgres://city_notes:city_notes@127.0.0.1:5432/city_notes',
      REDIS_URL: 'redis://127.0.0.1:6379',
      S3_ENDPOINT: 'http://127.0.0.1:9000',
      WEB_INTERNAL_URL: 'http://127.0.0.1:3000',
    });
  });

  it('uses the published ports of the file, and the shell over the file', () => {
    const text = [
      'DATABASE_URL=postgres://city_notes:city_notes@postgres:5432/city_notes',
      'REDIS_URL=redis://redis:6379/1',
      'DEV_POSTGRES_PORT=15432',
      'DEV_REDIS_PORT=16379',
    ].join('\n');
    const env = toHostEnv(text, { DEV_REDIS_PORT: '26379' });
    expect(env.DATABASE_URL).toBe('postgres://city_notes:city_notes@127.0.0.1:15432/city_notes');
    expect(env.REDIS_URL).toBe('redis://127.0.0.1:26379/1');
  });

  it('leaves every other host and value alone', () => {
    const text = [
      'S3_ENDPOINT=https://fsn1.your-objectstorage.com',
      'DATABASE_URL=postgres://redis:s3@db.example:5432/postgres',
      'SITE_URL=http://localhost:3000',
      'OTHER=http://webhooks.example/web',
      'S3_BUCKET_PHOTOS=s3',
    ].join('\n');
    expect(toHostEnv(text, {})).toEqual({
      S3_ENDPOINT: 'https://fsn1.your-objectstorage.com',
      DATABASE_URL: 'postgres://redis:s3@db.example:5432/postgres',
      SITE_URL: 'http://localhost:3000',
      OTHER: 'http://webhooks.example/web',
      S3_BUCKET_PHOTOS: 's3',
    });
  });

  it('drops inline comments and keeps quoted values whole', () => {
    const env = toHostEnv(
      "S3_ENDPOINT=http://s3:9000   # local\nOWNER_PASSWORD='pa$$word #1'\n",
      {},
    );
    expect(env).toEqual({ S3_ENDPOINT: 'http://127.0.0.1:9000', OWNER_PASSWORD: 'pa$$word #1' });
  });

  it('reads the example file into host addresses', () => {
    const env = readHostEnv(path.resolve(import.meta.dirname, '../../../../.env.example'));
    expect(env.DATABASE_URL).toMatch(/@127\.0\.0\.1:\d+\/city_notes$/);
  });
});
