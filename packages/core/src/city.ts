// @feature Place Search (place-search)
// @feature City Configuration (city-configuration)
// @feature Legal Notices (legal-notices)
// The City Entry a deployment serves: the schema of cities.config.ts and the one way to read it.
// Only entry points (web, worker, migrator, scripts) pick a city from `CITY`; everything else
// takes the City, or the values it needs, as a parameter.
import { z } from 'zod';
import rootConfig from '../../../cities.config';
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
  CATEGORY_IDS,
  CATEGORY_LABELS,
  ORIGIN_LABELS,
  ORIGINS,
} from './taxonomy';

const code = z.string().regex(/^[a-z]{2}$/, 'must be a two-letter ISO 639-1 code');
const text = z.string().trim().min(1);
const perLanguage = z.record(code, text);
const lon = z.number().min(-180).max(180);
const lat = z.number().min(-90).max(90);
const lonLat = z.tuple([lon, lat]);

export const languageSchema = z.strictObject({
  /** The language's own name, as the language switch shows it. */
  nativeName: text,
  /** The short code the menu shows for it ("ΕΛ"); unset shows the ISO code in capitals. */
  shortLabel: text.optional(),
  /** Its English name, as the Analysis prompts call it. */
  englishName: text,
  /** BCP 47 tag for date and number formatting. */
  intlLocale: text,
  /** Postgres text search configuration; `simple` for a language without a stemmer. */
  searchConfig: z.string().regex(/^[a-z_]+$/),
  /** The `lang` the place search asks for in this language; unset asks for local names. */
  placeSearchLanguage: z
    .string()
    .regex(/^[a-z]{2,8}$/)
    .optional(),
  /** What the Analysis must observe when writing in it. */
  writingRules: z.string().default(''),
});

export const cityEntrySchema = z.strictObject({
  /** The site's name per Site Language, in the capitals it is written with. */
  siteName: perLanguage,
  /** The index of the letter of the name that the header plate sets in red (the pun), per language. Optional. */
  siteNameAccent: z.record(code, z.number().int().min(0)).optional(),
  shortName: text,
  /** The Site Languages, in the order the switch lists them. */
  languages: z
    .array(code)
    .min(1)
    .refine((l) => new Set(l).size === l.length, 'lists a language twice'),
  defaultLanguage: code,
  /** The language of street signs: addresses are looked up and stored in it. */
  localLanguage: code,
  timeZone: z.string().refine((zone) => {
    try {
      new Intl.DateTimeFormat('en', { timeZone: zone });
      return true;
    } catch {
      return false;
    }
  }, 'is not a time zone'),
  area: z.strictObject({
    bbox: z
      .strictObject({ minLon: lon, minLat: lat, maxLon: lon, maxLat: lat })
      .refine((b) => b.minLon < b.maxLon && b.minLat < b.maxLat, 'is empty'),
  }),
  map: z.strictObject({ center: lonLat, zoom: z.number().min(0).max(22), pinStart: lonLat }),
  /** Copy that names the site's city, written whole in every Site Language. */
  text: z.strictObject({
    tagline: perLanguage,
    cityName: perLanguage,
    /** Marks a City Note outside the area. */
    outOfArea: perLanguage,
    /** Shown when manually given coordinates fall outside the area. */
    outOfAreaWarning: perLanguage,
    /** Says which time zone a Captured at field is in. */
    timeZoneNote: perLanguage,
    /** Credit of the boundary sources; required with `places`. */
    placesCredit: perLanguage.optional(),
  }),
  analysis: z.strictObject({ areaName: text }),
  /**
   * Who runs this deployment, for the privacy-and-contact page (ADR 0033). Product code names no
   * person, address or authority; they live here.
   */
  legal: z.strictObject({
    /** Shown as the data controller: a person's name, a pseudonym or an organisation. */
    controller: text,
    /** Where Viewers write to object, correct or have something removed. Public. */
    contactEmail: z.email(),
    /** The data protection supervisory authority Viewers may complain to. */
    authority: z.strictObject({ name: perLanguage, url: z.url() }),
  }),
  /** Boundary files (docs/development.md); a city may have none. */
  places: z
    .strictObject({ dir: z.string().regex(/^cities\//, 'must be under cities/') })
    .optional(),
});

export type CityConfig = {
  languages: Record<string, z.input<typeof languageSchema>>;
  cities: Record<string, z.input<typeof cityEntrySchema>>;
};

export type Language = z.output<typeof languageSchema>;
export type BoundingBox = z.output<typeof cityEntrySchema>['area']['bbox'];
/** A validated City Entry. Plain data, so it can cross to client components. */
export type City = z.output<typeof cityEntrySchema> & {
  id: string;
  /** The definitions of the Site Languages and the local language. */
  languageDefs: Record<string, Language>;
};

export class CityError extends Error {
  override name = 'CityError';
}

export const cityIds = (config: CityConfig = rootConfig) => Object.keys(config.cities);

const known = (config: CityConfig) => `known cities: ${cityIds(config).join(', ')}`;

/** Every Category, Origin and Attribute name that `language` lacks. */
export function missingLabels(language: string): string[] {
  const missing = (what: string, labels: Record<string, string>) =>
    labels[language]?.trim() ? [] : [what];
  return [
    ...CATEGORY_IDS.flatMap((id) => missing(`Category name of "${id}"`, CATEGORY_LABELS[id])),
    ...ORIGINS.flatMap((o) => missing(`Origin name of "${o}"`, ORIGIN_LABELS[o])),
    ...ATTRIBUTE_IDS.flatMap((a) => missing(`Attribute name of "${a}"`, ATTRIBUTE_LABELS[a])),
  ];
}

/** The validated City Entry `id`; throws CityError naming everything that is wrong. */
export function resolveCity(id: string | undefined, config: CityConfig = rootConfig): City {
  if (!id) throw new CityError(`CITY is not set; ${known(config)}`);
  if (!Object.hasOwn(config.cities, id))
    throw new CityError(`CITY: unknown city "${id}"; ${known(config)}`);
  const parsed = cityEntrySchema.safeParse(config.cities[id]);
  const fail = (problems: string[]) =>
    new CityError(`Invalid City Entry "${id}":\n${problems.map((p) => `  ${p}`).join('\n')}`);
  if (!parsed.success)
    throw fail(parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`));
  const entry = parsed.data;

  const problems: string[] = [];
  if (!entry.languages.includes(entry.defaultLanguage))
    problems.push(`defaultLanguage: "${entry.defaultLanguage}" is not one of its languages`);
  if (entry.places && !entry.text.placesCredit)
    problems.push('text.placesCredit: required with places');
  const languageDefs: Record<string, Language> = {};
  for (const language of new Set([...entry.languages, entry.localLanguage])) {
    const def = languageSchema.safeParse(config.languages[language]);
    if (def.success) languageDefs[language] = def.data;
    else problems.push(`language "${language}": not defined correctly under languages`);
  }
  for (const language of entry.languages) {
    for (const [key, values] of Object.entries(entry.text)) {
      if (values && !values[language]) problems.push(`text.${key}: missing in "${language}"`);
    }
    if (!entry.siteName[language]) problems.push(`siteName: missing in "${language}"`);
    if (!entry.legal.authority.name[language])
      problems.push(`legal.authority.name: missing in "${language}"`);
    const accent = entry.siteNameAccent?.[language];
    if (accent !== undefined && accent >= [...(entry.siteName[language] ?? '')].length)
      problems.push(`siteNameAccent: ${accent} is not a letter of the siteName in "${language}"`);
    problems.push(...missingLabels(language).map((m) => `${m}: missing in "${language}"`));
  }
  if (problems.length) throw fail(problems);
  return { ...entry, id, languageDefs };
}
