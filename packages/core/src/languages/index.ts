// @feature City Configuration (city-configuration)
// @feature City Note Places (city-note-places)
// What code a language needs beyond its definition in cities.config.ts and its labels and
// interface catalogues: today only a transliteration to Latin, for a language in another script.
import { transliterate as greek } from './el';

const TRANSLITERATORS: Record<string, (text: string) => string> = { el: greek };

export const transliteratorFor = (language: string) => TRANSLITERATORS[language];
