// @feature City Note Capture (city-note-capture)
import { describe, expect, it } from 'vitest';
import { splitPair } from './coordinates';

describe('splitPair', () => {
  it('splits a pasted pair into latitude and longitude', () => {
    expect(splitPair('37.9838, 23.7275')).toEqual({ lat: '37.9838', lon: '23.7275' });
  });
});
