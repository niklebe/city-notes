// @feature City Note Capture (city-note-capture)
import { describe, expect, it } from 'vitest';
import { fitWithin, isAcceptedImage } from './downscale';

describe('fitWithin', () => {
  it('shrinks a 12 MP photo to 2048 px on the long edge', () => {
    expect(fitWithin(4032, 3024)).toEqual({ width: 2048, height: 1536, scaled: true });
    expect(fitWithin(3024, 4032)).toEqual({ width: 1536, height: 2048, scaled: true });
  });
  it('leaves small photos alone', () => {
    expect(fitWithin(1600, 1200)).toEqual({ width: 1600, height: 1200, scaled: false });
  });
});

describe('isAcceptedImage', () => {
  it('accepts JPEG, PNG, HEIC and WebP and rejects other files', () => {
    expect(isAcceptedImage({ type: 'image/jpeg', name: 'a.jpg' })).toBe(true);
    expect(isAcceptedImage({ type: 'image/heic', name: 'a.heic' })).toBe(true);
    expect(isAcceptedImage({ type: '', name: 'IMG_1.HEIC' })).toBe(true);
    expect(isAcceptedImage({ type: 'application/pdf', name: 'a.pdf' })).toBe(false);
    expect(isAcceptedImage({ type: 'image/gif', name: 'a.gif' })).toBe(false);
  });
});
