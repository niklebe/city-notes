// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
import { describe, expect, it } from 'vitest';
import { slugify } from '../slug';
import { transliterate } from './el';

describe('transliterate (ELOT 743)', () => {
  it.each([
    ['Σπύρου Τρικούπη', 'Spyrou Trikoupi'],
    ['Πειραιώς', 'Peiraios'],
    ['Οικονόμου', 'Oikonomou'],
    ['Αυγής', 'Avgis'],
    ['Ευτέρπης', 'Efterpis'],
    ['Εύβοιας', 'Evvoias'],
    ['Ναυπλίου', 'Nafpliou'],
    ['Αγγέλου', 'Angelou'],
    ['Σφιγγός', 'Sfingos'],
    ['Γκύζη', 'Gkyzi'],
    ['Μπενάκη', 'Benaki'],
    ['Ολύμπου', 'Olympou'],
    ['Ντόρη', 'Ntori'],
    ['Χαλανδρίου', 'Chalandriou'],
    ['Ψυχικού', 'Psychikou'],
    ['Υιοθεσίας', 'Yiothesias'],
  ])('reads digraphs: %s', (el, en) => {
    expect(transliterate(el)).toBe(en);
  });

  it('drops accents and lets a diaeresis or an accented first vowel split a pair', () => {
    expect(transliterate('Μαΐου')).toBe('Maiou');
    expect(transliterate('Ταΰγετου')).toBe('Taygetou');
    expect(transliterate('Άυπνου')).toBe('Aypnou');
    expect(transliterate('προϋπόθεση')).toBe('proypothesi');
    expect(transliterate('Αϊδίνη')).toBe('Aidini');
  });

  it('follows the capitals of the source', () => {
    expect(transliterate('ΕΞΑΡΧΕΙΑ')).toBe('EXARCHEIA');
    expect(transliterate('ΘΗΣΕΙΟ')).toBe('THISEIO');
    expect(transliterate('Θησείο')).toBe('Thiseio');
    expect(transliterate('ΑΓΙΟΣ ΙΩΑΝΝΗΣ Ο ΡΕΝΤΗΣ')).toBe('AGIOS IOANNIS O RENTIS');
    expect(transliterate('Άνω Λιόσια')).toBe('Ano Liosia');
  });

  it('keeps everything that is not Greek', () => {
    expect(transliterate('28ης Οκτωβρίου 12-14, Café')).toBe('28is Oktovriou 12-14, Café');
  });

  it('makes slugs', () => {
    expect(slugify(transliterate('Πλατεία Αττικής'))).toBe('plateia-attikis');
    expect(slugify('Μ. ΚΑΤΩ / x')).toBe('x');
  });
});
