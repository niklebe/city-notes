// @feature City Note Capture (city-note-capture)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
import { resolveCity } from '@city-notes/core/city';
import { isInArea } from '@city-notes/core/geo';
import { describe, expect, it } from 'vitest';
import { formatCoordinate, parseCoordinate, splitPair } from './coordinates';

const { area } = resolveCity('athens');

describe('parseCoordinate', () => {
  it.each([
    ['37.9838', 37.9838],
    [' 23.7275 ', 23.7275],
    ['37,9838', 37.9838],
    ['-12', -12],
    ['90', 90],
  ])('reads typed latitude %j', (text, value) => {
    expect(parseCoordinate(text, 'lat')).toEqual({ kind: 'ok', value });
  });

  it('tells an empty field from an invalid one', () => {
    expect(parseCoordinate('  ', 'lat')).toEqual({ kind: 'empty' });
  });

  it.each(['abc', '37.9.8', '37,983,8', '1e1', '0x10', 'Infinity', '37.9838°', '90.01', '-91'])(
    'rejects latitude %j',
    (text) => {
      expect(parseCoordinate(text, 'lat')).toEqual({ kind: 'invalid' });
    },
  );

  it('allows longitude up to 180', () => {
    expect(parseCoordinate('-180', 'lon')).toEqual({ kind: 'ok', value: -180 });
    expect(parseCoordinate('180.5', 'lon')).toEqual({ kind: 'invalid' });
  });
});

describe('splitPair', () => {
  it.each(['37.9838, 23.7275', '37.9838; 23.7275', '37.9838 23.7275', ' 37.9838 ;23.7275\n'])(
    'splits the pasted pair %j',
    (text) => {
      expect(splitPair(text)).toEqual({ lat: '37.9838', lon: '23.7275' });
    },
  );

  it('keeps decimal commas inside a pair', () => {
    expect(splitPair('37,9838, 23,7275')).toEqual({ lat: '37,9838', lon: '23,7275' });
  });

  it.each(['37.9838', '37,9838', 'Stadiou 12', '37.9 23.7 5', ''])('leaves %j alone', (text) => {
    expect(splitPair(text)).toBeNull();
  });
});

it('swapped values stay valid coordinates but fall outside Attica', () => {
  expect(parseCoordinate('23.7275', 'lat').kind).toBe('ok');
  expect(parseCoordinate('37.9838', 'lon').kind).toBe('ok');
  expect(isInArea(area, 37.9838, 23.7275)).toBe(false);
  expect(isInArea(area, 23.7275, 37.9838)).toBe(true);
});

it('keeps all of Attica inside the area', () => {
  // Lavrio, Marathon, Megara
  expect(isInArea(area, 24.0564, 37.7141)).toBe(true);
  expect(isInArea(area, 23.9636, 38.1532)).toBe(true);
  expect(isInArea(area, 23.344, 37.9964)).toBe(true);
});

it('formats a map point to six decimals without trailing zeros', () => {
  expect(formatCoordinate(37.981)).toBe('37.981');
  expect(formatCoordinate(23.73123456789)).toBe('23.731235');
});
