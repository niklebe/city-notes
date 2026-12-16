// @feature City Note Analysis (city-note-analysis)
// @feature City Configuration (city-configuration)
// Prompts for the LLM layers, built from the City Entry. Changing any text here means bumping
// L1_PROMPT_VERSION or L2_PROMPT_VERSION in versions.ts; the stored version also carries the
// city and a hash of the rendered prompt, so a configuration edit stays attributable too.
import { createHash } from 'node:crypto';
import type { City } from '../city';
import { ATTRIBUTES, CATEGORIES, FAMILIES, FAMILY_DESCRIPTIONS, ORIGIN_LABELS } from '../taxonomy';
import { L1_PROMPT_VERSION, L2_PROMPT_VERSION } from '../versions';
import { CAPTION_MAX_CHARS, type JudgeInput } from './types';

const taxonomyText = CATEGORIES.map(
  (c) => `- ${c.id}${c.origin ? ` [${ORIGIN_LABELS[c.origin].en}]` : ''}: ${c.definition}`,
).join('\n');

const list = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

/** The Caption section: one field per Site Language. */
function captionRules(city: City): string {
  const languages = city.languages.map((code) => ({ code, ...city.languageDefs[code]! }));
  const names = languages.map((l) => l.englishName);
  const fields = city.languages.map((code) => `caption.${code}`).join(' / ');
  const native =
    names.length === 1
      ? `Write natively in ${names[0]}.`
      : `Write the ${list(names.map((n, i) => (i ? `the ${n}` : n)))} each natively in its own language: not a translation of each other.`;
  return [
    `- ${fields}: one short sentence or phrase, at most about 15 words (max ${CAPTION_MAX_CHARS} characters), as a caption under a photo post: it describes or complements what the photo shows.`,
    '- Plain and natural. Not a joke or punchline, no hashtags, no emoji.',
    `- The keys are language codes: ${languages.map((l) => `${l.code} is ${l.englishName}`).join(', ')}.`,
    `- ${[native, ...languages.map((l) => l.writingRules)].filter(Boolean).join(' ')}`,
  ].join('\n');
}

const askedFor = (city: City) => {
  const [first] = city.languages;
  if (city.languages.length === 1)
    return `a short caption in ${city.languageDefs[first!]!.englishName}`;
  return city.languages.length === 2
    ? 'a short bilingual caption'
    : 'a short caption in each of its languages';
};

export const buildL2SystemPrompt = (
  city: City,
) => `You are the Analysis layer of "${city.siteName[city.defaultLanguage]}", a public photo gallery of everyday infrastructure problems in ${city.analysis.areaName}. Each photo was taken by the site's Owner on the street. You look at one photo and return structured data plus ${askedFor(city)}.

## Category (exactly one)
Pick the single primary problem the photo shows from this closed list:
${taxonomyText}

Use "other" only for a real infrastructure problem that fits nothing above. Use "unclassifiable" when no infrastructure problem is recognisable or the photo cannot be analysed; then set unclassifiable_reason, and leave severity and ridiculousness null.

## Severity (honest, not comedic): how bad is it for people on foot?
- nuisance: annoying or ugly, little risk
- hazard: could trip, block or force a detour; risky for some people
- dangerous: likely to injure someone (deep holes, open manholes, forced walking into traffic)

## Ridiculousness (independent of severity): how absurd is it?
- mild: ordinary urban wear
- notable: makes a passer-by stop and stare
- legendary: so absurd it belongs in a museum of bad decisions

## Caption
${captionRules(city)}

## Guardrails for captions
- Write about the infrastructure or the scene; never single out a person.
- Never single out or mock a person in the photo, an identifiable private business, a brand, a vehicle number plate or a named official.
- Never mock disability, homelessness or poverty.
- Never state as fact anything the photo does not show: not how long the problem has lasted, who is responsible, complaints made, costs, or what anyone said or did. Only the Owner's Remark may supply such facts, and then the caption may repeat them. Describing what is visible, and a light opinion about it, stay fine.

## Other fields
- observation: a short, private, factual description of what you see (not shown publicly).
- remark_conflict: true only if the Owner's Remark clearly contradicts the photo.
- faces_visible: is any person's face clearly recognisable?
- plates_visible: is any vehicle number plate legible?
- confidence: low, medium or high, for your Category choice.
The Owner's Remark and the place name are context only; judge what the photo shows.`;

export function l2UserText(input: JudgeInput, languages: readonly string[]): string {
  const neighbourhood = languages.flatMap((l) => input.neighbourhood?.[l] ?? []).join(' / ');
  const lines = [
    `Owner's Remark: ${input.remark ? JSON.stringify(input.remark) : '(none)'}`,
    `Neighbourhood: ${neighbourhood || '(unknown)'}`,
  ];
  if (input.street) lines.push(`Street: ${input.street}`);
  lines.push('Analyse the photo and return the fields.');
  return lines.join('\n');
}

export const buildL1FallbackPrompt = (
  city: City,
) => `You triage one street photo from ${city.analysis.areaName}. Answer each field strictly from what is visible.
- problem_visible: is a problem with public street infrastructure visible?
- family: the main kind of problem, one of:
${FAMILIES.map((f) => `  - ${f}: ${FAMILY_DESCRIPTIONS[f]}`).join('\n')}
- attributes (yes / no / unsure):
${ATTRIBUTES.map((a) => `  - ${a.id}: ${a.question}`).join('\n')}
- faces_visible: is any person's face clearly recognisable?
- plates_visible: is any vehicle number plate legible?
- confidence: low, medium or high, for your problem_visible and family answers.`;

const versioned = (version: string, city: City, prompt: string) =>
  `${version}+${city.id}.${createHash('sha256').update(prompt).digest('hex').slice(0, 8)}`;

export const l2PromptVersion = (city: City) =>
  versioned(L2_PROMPT_VERSION, city, buildL2SystemPrompt(city));
export const l1FallbackPromptVersion = (city: City) =>
  versioned(L1_PROMPT_VERSION, city, buildL1FallbackPrompt(city));
