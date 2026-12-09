// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Analysis (city-note-analysis)
import { describe, expect, it } from 'vitest';
import { shownCaption } from './caption';

const caption = { el: 'Λακούβα.', en: 'Pothole.' };

describe('the caption a City Note shows', () => {
  it('is the generated Caption in the language when there is no Remark', () => {
    const note = { captionOverride: null, remark: null, caption };
    expect(shownCaption('el', note)).toBe('Λακούβα.');
    expect(shownCaption('en', note)).toBe('Pothole.');
  });

  it('is the Remark, in every language, when the Owner wrote one', () => {
    const note = { captionOverride: null, remark: 'Since May.', caption };
    expect(shownCaption('el', note)).toBe('Since May.');
    expect(shownCaption('en', note)).toBe('Since May.');
  });

  it('is the Override over the Remark, in its own language only', () => {
    const note = { captionOverride: { en: 'Still there.' }, remark: 'Από τον Μάιο.', caption };
    expect(shownCaption('en', note)).toBe('Still there.');
    expect(shownCaption('el', note)).toBe('Από τον Μάιο.');
  });

  it('falls back to another language when the generated Caption lacks this one', () => {
    expect(shownCaption('el', { captionOverride: null, remark: null, caption: { en: 'A.' } })).toBe(
      'A.',
    );
  });
});
