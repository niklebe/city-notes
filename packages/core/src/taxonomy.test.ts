// @feature City Note Analysis (city-note-analysis)
import { describe, expect, it } from 'vitest';
import {
  ATTRIBUTE_IDS,
  CATEGORIES,
  categoriesOfOrigin,
  FAMILIES,
  familyAgrees,
  isCategory,
  originOf,
  TAXONOMY_VERSION,
} from './taxonomy';

describe('Taxonomy v1', () => {
  it('is versioned', () => {
    expect(TAXONOMY_VERSION).toMatch(/^tax\d+$/);
  });

  it('maps every real Category to an Origin and at least one family', () => {
    const real = CATEGORIES.filter((c) => c.id !== 'other' && c.id !== 'unclassifiable');
    expect(real).toHaveLength(20);
    for (const c of real) {
      expect(c.origin, c.id).not.toBeNull();
      expect(c.families.length, c.id).toBeGreaterThan(0);
      for (const f of c.families) expect(FAMILIES).toContain(f);
    }
  });

  it('includes other and unclassifiable, with no Origin', () => {
    expect(isCategory('other')).toBe(true);
    expect(isCategory('unclassifiable')).toBe(true);
    expect(originOf('other')).toBeNull();
    expect(originOf('unclassifiable')).toBeNull();
  });

  it('derives Origin from the Category', () => {
    expect(originOf('bad-parking')).toBe('misuse');
    expect(originOf('pothole')).toBe('neglect');
    expect(categoriesOfOrigin('municipal-made')).toContain('hostile-crossing');
  });

  it('has unique Category ids', () => {
    const ids = CATEGORIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('counts family agreement for multi-family and catch-all Categories', () => {
    expect(familyAgrees('botched-repair', 'road-surface')).toBe(true);
    expect(familyAgrees('botched-repair', 'pavement-walkway')).toBe(true);
    expect(familyAgrees('broken-pavement', 'waste')).toBe(false);
    expect(familyAgrees('other', 'waste')).toBe(true);
    expect(familyAgrees('other', 'none')).toBe(false);
  });

  it('has 9 Attributes', () => {
    expect(ATTRIBUTE_IDS).toHaveLength(9);
  });
});
