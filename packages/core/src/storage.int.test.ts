// @feature Platform Infrastructure (platform-infrastructure)
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { originalKey, variantKey } from './storage';
import { startS3 } from './testing/s3';

let s3: Awaited<ReturnType<typeof startS3>>;
beforeAll(async () => {
  s3 = await startS3();
});
afterAll(async () => s3?.stop());

const id = '0b6f2a3e-4c1d-4e8f-9a7b-2c3d4e5f6a7b';

describe('storage client against an S3 gateway', () => {
  it('puts and gets an object by derived key', async () => {
    const body = Buffer.from('fake-jpeg-bytes');
    await s3.storage.put(originalKey(id, 'jpg'), body, 'image/jpeg');
    const got = await s3.storage.getBuffer(originalKey(id, 'jpg'));
    expect(got?.toString()).toBe('fake-jpeg-bytes');
    expect(await s3.storage.exists(originalKey(id, 'jpg'))).toBe(true);
  });

  it('returns null for a missing variant', async () => {
    expect(await s3.storage.get(variantKey(id, 320))).toBeNull();
    expect(await s3.storage.exists(variantKey(id, 320))).toBe(false);
  });
});
