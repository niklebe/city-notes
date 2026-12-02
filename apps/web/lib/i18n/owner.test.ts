// @feature Owner Interface Language (owner-interface-language)
import { FAMILIES } from '@city-notes/core/taxonomy';
import { describe, expect, it } from 'vitest';
import { LOCALES } from './locales';
import { ownerMessages } from './owner';

/** Every leaf of a catalogue as "path: type", so two catalogues can be compared. */
function leaves(value: unknown, path = ''): [string, unknown][] {
  if (typeof value !== 'object' || value === null) return [[path, value]];
  return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
}
const shape = (v: unknown) => leaves(v).map(([path, leaf]) => `${path}: ${typeof leaf}`);

describe('Owner catalogues', () => {
  it('have the same shape in Greek and English', () => {
    expect(shape(ownerMessages('el')).sort()).toEqual(shape(ownerMessages('en')).sort());
  });

  it.each(LOCALES)('%s has no empty text', (locale) => {
    for (const [path, leaf] of leaves(ownerMessages(locale)))
      if (typeof leaf === 'string') expect(leaf.trim(), path).not.toBe('');
  });

  it.each(LOCALES)('%s names every problem family', (locale) => {
    expect(Object.keys(ownerMessages(locale).review.families).sort()).toEqual([...FAMILIES].sort());
  });
});
