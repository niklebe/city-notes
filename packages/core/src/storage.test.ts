// @feature Platform Infrastructure (platform-infrastructure)
import { describe, expect, it } from 'vitest';
import { analysisJpegKey, originalKey, StorageKeyError, variantKey } from './storage';

const id = '0b6f2a3e-4c1d-4e8f-9a7b-2c3d4e5f6a7b';

describe('storage keys', () => {
  it('derives original and variant keys from the City Note id', () => {
    expect(originalKey(id, 'jpg')).toBe(`notes/${id}/original.jpg`);
    expect(variantKey(id, 800)).toBe(`notes/${id}/w800.webp`);
    expect(analysisJpegKey(id)).toBe(`notes/${id}/analysis.jpg`);
  });

  it('rejects anything that is not a uuid', () => {
    for (const bad of ['../etc/passwd', 'abc', `${id}/../x`, '', id.toUpperCase() + 'x']) {
      expect(() => variantKey(bad, 800)).toThrow(StorageKeyError);
    }
  });

  it('rejects widths that are not a fixed variant', () => {
    expect(() => variantKey(id, 1024)).toThrow(StorageKeyError);
  });

  it('rejects unsupported original extensions', () => {
    // @ts-expect-error runtime guard for untyped callers
    expect(() => originalKey(id, 'exe')).toThrow(StorageKeyError);
  });
});
