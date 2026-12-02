// @feature City Note Places (city-note-places)
// Greek to Latin script, following the ELOT 743 transcription, for place and street names that
// come without a Latin form; and the slug made from such a name.

const SINGLE: Record<string, string> = {
  α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm',
  ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch',
  ψ: 'ps', ω: 'o',
}; // prettier-ignore

/** Vowel pairs read as one sound. */
const VOWEL_PAIRS: Record<string, string> = { ου: 'ou', αι: 'ai', ει: 'ei', οι: 'oi', υι: 'yi' };
/** αυ, ευ, ηυ: the υ is read `v` before a vowel or voiced consonant, else `f`. */
const BEFORE_V_OR_F: Record<string, string> = { α: 'a', ε: 'e', η: 'i' };
const VOICED = 'αεηιουωβγδζλμνρ';
const GAMMA_PAIRS: Record<string, string> = { γγ: 'ng', γξ: 'nx', γχ: 'nch' };

const ACUTE = '́';
const DIAERESIS = '̈';

type Letter = { base: string; upper: boolean; marks: string; greek: boolean };

function letters(s: string): Letter[] {
  const out: Letter[] = [];
  for (const ch of s.normalize('NFD')) {
    const last = out[out.length - 1];
    if (/\p{M}/u.test(ch) && last?.greek) {
      last.marks += ch;
      continue;
    }
    const base = ch.toLowerCase();
    const greek = base in SINGLE;
    out.push({ base: greek ? base : ch, upper: greek && ch !== base, marks: '', greek });
  }
  return out;
}

/** The two letters are read together: neither an accent on the first nor a diaeresis splits them. */
const joined = (a: Letter, b: Letter | undefined): b is Letter =>
  !!b && b.greek && !a.marks.includes(ACUTE) && !b.marks.includes(DIAERESIS);

/** Non-Greek characters are kept as they are. Capitals follow the source. */
export function transliterate(s: string): string {
  const l = letters(s);
  let out = '';
  for (let i = 0; i < l.length; i++) {
    const a = l[i]!;
    if (!a.greek) {
      out += a.base;
      continue;
    }
    const b = l[i + 1];
    const pair = b?.greek ? a.base + b.base : '';
    let latin: string | undefined;
    let used = 1;
    if (joined(a, b) && VOWEL_PAIRS[pair]) {
      latin = VOWEL_PAIRS[pair];
      used = 2;
    } else if (joined(a, b) && b.base === 'υ' && BEFORE_V_OR_F[a.base]) {
      const next = l[i + 2];
      latin = BEFORE_V_OR_F[a.base] + (next?.greek && VOICED.includes(next.base) ? 'v' : 'f');
      used = 2;
    } else if (GAMMA_PAIRS[pair]) {
      latin = GAMMA_PAIRS[pair];
      used = 2;
    } else if (pair === 'γκ') {
      latin = 'gk';
      used = 2;
    } else if (pair === 'μπ') {
      // `b` at either end of a word, `mp` inside it.
      latin = l[i - 1]?.greek && l[i + 2]?.greek ? 'mp' : 'b';
      used = 2;
    }
    latin ??= SINGLE[a.base]!;
    if (a.upper) {
      // ΘΗΣΕΙΟ -> THISEIO, Θησείο -> Thiseio.
      const after = l[i + used];
      const allCaps = after?.greek ? after.upper : (used === 2 && b!.upper) || !!l[i - 1]?.upper;
      latin = allCaps ? latin.toUpperCase() : latin[0]!.toUpperCase() + latin.slice(1);
    }
    out += latin;
    i += used - 1;
  }
  return out.normalize('NFC');
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
