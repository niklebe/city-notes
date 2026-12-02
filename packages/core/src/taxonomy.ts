// @feature City Note Analysis (city-note-analysis)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// Taxonomy v1, problem families and Attributes v1 (design.md D8, ADR 0006). Closed and versioned:
// changing anything here means bumping TAXONOMY_VERSION in versions.ts.
export { TAXONOMY_VERSION } from './versions';

export const ORIGINS = ['neglect', 'misuse', 'municipal-made'] as const;
export type Origin = (typeof ORIGINS)[number];

/** Display names by language code; every shipped Site Language needs one (city.ts checks). */
export type Labels = Record<string, string>;

export const ORIGIN_LABELS: Record<Origin, Labels> = {
  neglect: { en: 'Neglect', el: 'Εγκατάλειψη' },
  misuse: { en: 'Misuse', el: 'Κακή χρήση' },
  'municipal-made': { en: 'Municipal-made', el: 'Έργο του Δήμου' },
};

/** L1's broad problem families. `none` means no infrastructure problem. */
export const FAMILIES = [
  'road-surface',
  'pavement-walkway',
  'waste',
  'vehicles-parking',
  'street-furniture-lighting',
  'water-drainage',
  'buildings-utilities',
  'works-obstructions',
  'accessibility-design',
  'none',
] as const;
export type Family = (typeof FAMILIES)[number];

export const FAMILY_DESCRIPTIONS: Record<Family, string> = {
  'road-surface': 'Damage to the road itself: potholes, cracks, sunken or patched asphalt',
  'pavement-walkway': 'Sidewalks and footpaths: broken slabs, obstructions, overgrowth',
  waste: 'Rubbish: overflowing bins, dumped furniture or debris',
  'vehicles-parking': 'Cars, motorbikes or scooters parked where they block people',
  'street-furniture-lighting': 'Benches, bollards, signs, railings, street lights',
  'water-drainage': 'Flooding, standing water, blocked or broken drains, leaks',
  'buildings-utilities': 'Building facades, exposed cables or pipes, graffiti on structures',
  'works-obstructions': 'Roadworks, barriers, cones, scaffolding, leftover construction',
  'accessibility-design': 'Missing ramps, dangerous crossings, absurd or hostile design',
  none: 'No infrastructure problem is visible',
};

export type CategoryDef = {
  id: string;
  origin: Origin | null;
  /** Families that count as agreement with L1. `other` matches any family except none. */
  families: readonly Family[];
  definition: string;
};

export const CATEGORIES = [
  // Neglect
  {
    id: 'pothole',
    origin: 'neglect',
    families: ['road-surface'],
    definition: 'A hole or broken patch in the road surface.',
  },
  {
    id: 'broken-pavement',
    origin: 'neglect',
    families: ['pavement-walkway'],
    definition: 'Cracked, missing, loose or sunken sidewalk slabs or kerbs.',
  },
  {
    id: 'broken-street-furniture',
    origin: 'neglect',
    families: ['street-furniture-lighting'],
    definition: 'Damaged or missing benches, bollards, signs, railings or bins.',
  },
  {
    id: 'broken-lighting',
    origin: 'neglect',
    families: ['street-furniture-lighting'],
    definition: 'A street light that is broken, hanging, missing or exposed.',
  },
  {
    id: 'drainage-flooding',
    origin: 'neglect',
    families: ['water-drainage'],
    definition: 'Standing water, flooding, blocked or broken drains, leaking pipes.',
  },
  {
    id: 'garbage-overflow',
    origin: 'neglect',
    families: ['waste'],
    definition: 'Municipal bins overflowing or rubbish left uncollected around them.',
  },
  {
    id: 'dilapidated-building',
    origin: 'neglect',
    families: ['buildings-utilities'],
    definition: 'A crumbling or abandoned building, falling plaster, unsafe facade.',
  },
  {
    id: 'vegetation-obstruction',
    origin: 'neglect',
    families: ['pavement-walkway'],
    definition: 'Overgrown plants or trees blocking a walkway, sign or light.',
  },
  {
    id: 'exposed-utilities',
    origin: 'neglect',
    families: ['buildings-utilities'],
    definition: 'Exposed cables, open junction boxes, uncovered manholes or pipes.',
  },
  // Misuse
  {
    id: 'bad-parking',
    origin: 'misuse',
    families: ['vehicles-parking'],
    definition: 'Vehicles parked on sidewalks, crossings, ramps or blocking passage.',
  },
  {
    id: 'blocked-sidewalk',
    origin: 'misuse',
    families: ['pavement-walkway'],
    definition: 'Non-vehicle obstructions on a sidewalk: café tables, merchandise, signs.',
  },
  {
    id: 'illegal-dumping',
    origin: 'misuse',
    families: ['waste'],
    definition: 'Furniture, construction debris or bags dumped away from bins.',
  },
  {
    id: 'graffiti-vandalism',
    origin: 'misuse',
    families: ['buildings-utilities'],
    definition: 'Graffiti, tags or deliberate damage to public property.',
  },
  // Municipal-made
  {
    id: 'city-obstruction',
    origin: 'municipal-made',
    families: ['works-obstructions'],
    definition:
      'Something the city placed in the way: a pole, kiosk or bin in the middle of the walkway.',
  },
  {
    id: 'leftover-hazard',
    origin: 'municipal-made',
    families: ['works-obstructions'],
    definition: 'Cones, barriers, plates or materials left behind after works.',
  },
  {
    id: 'botched-repair',
    origin: 'municipal-made',
    families: ['road-surface', 'pavement-walkway'],
    definition: 'A repair that is obviously bad: mismatched patch, raised lid, half-filled hole.',
  },
  {
    id: 'unfinished-works',
    origin: 'municipal-made',
    families: ['works-obstructions'],
    definition: 'Works that are open, fenced and abandoned or dragging on.',
  },
  {
    id: 'accessibility-failure',
    origin: 'municipal-made',
    families: ['accessibility-design'],
    definition:
      'Missing or unusable ramps, tactile paving leading into obstacles, blocked accessible routes.',
  },
  {
    id: 'hostile-crossing',
    origin: 'municipal-made',
    families: ['accessibility-design'],
    definition: 'A pedestrian crossing that is dangerous, missing or leads nowhere.',
  },
  {
    id: 'design-absurdity',
    origin: 'municipal-made',
    families: ['accessibility-design'],
    definition:
      'Infrastructure that makes no sense as built: a ramp into a wall, a bench facing a dumpster.',
  },
  // Catch-alls
  {
    id: 'other',
    origin: null,
    families: FAMILIES.filter((f) => f !== 'none'),
    definition: 'A real infrastructure problem that fits no other Category.',
  },
  {
    id: 'unclassifiable',
    origin: null,
    families: ['none'],
    definition: 'No infrastructure problem is recognisable, or the photo cannot be analysed.',
  },
] as const satisfies readonly CategoryDef[];

export type Category = (typeof CATEGORIES)[number]['id'];
export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as [Category, ...Category[]];

/**
 * Public display names. Labels are presentation, not part of the closed set, so changing one
 * does not bump TAXONOMY_VERSION. Search indexes them too: the `category_name` table (migration
 * 0004) must hold exactly these values; an integration test checks it.
 */
export const CATEGORY_LABELS: Record<Category, Labels> = {
  pothole: { en: 'Pothole', el: 'Λακούβα' },
  'broken-pavement': { en: 'Broken pavement', el: 'Σπασμένο πεζοδρόμιο' },
  'broken-street-furniture': { en: 'Broken street furniture', el: 'Χαλασμένος αστικός εξοπλισμός' },
  'broken-lighting': { en: 'Broken street light', el: 'Χαλασμένος φωτισμός' },
  'drainage-flooding': { en: 'Drainage and flooding', el: 'Αποχέτευση και πλημμύρα' },
  'garbage-overflow': { en: 'Overflowing bins', el: 'Ξεχειλισμένοι κάδοι' },
  'dilapidated-building': { en: 'Dilapidated building', el: 'Ερειπωμένο κτίριο' },
  'vegetation-obstruction': { en: 'Overgrown vegetation', el: 'Βλάστηση που εμποδίζει' },
  'exposed-utilities': { en: 'Exposed utilities', el: 'Εκτεθειμένα δίκτυα' },
  'bad-parking': { en: 'Bad parking', el: 'Παρκάρισμα όπου να ’ναι' },
  'blocked-sidewalk': { en: 'Blocked sidewalk', el: 'Κατειλημμένο πεζοδρόμιο' },
  'illegal-dumping': { en: 'Illegal dumping', el: 'Παράνομη απόρριψη' },
  'graffiti-vandalism': { en: 'Graffiti and vandalism', el: 'Γκράφιτι και βανδαλισμός' },
  'city-obstruction': { en: 'City-made obstruction', el: 'Εμπόδιο του Δήμου' },
  'leftover-hazard': { en: 'Leftover hazard', el: 'Ξεχασμένα υλικά έργων' },
  'botched-repair': { en: 'Botched repair', el: 'Μπαλωματιά' },
  'unfinished-works': { en: 'Unfinished works', el: 'Ημιτελή έργα' },
  'accessibility-failure': { en: 'Accessibility failure', el: 'Αποτυχία προσβασιμότητας' },
  'hostile-crossing': { en: 'Hostile crossing', el: 'Εχθρική διάβαση' },
  'design-absurdity': { en: 'Design absurdity', el: 'Σχεδιαστικός παραλογισμός' },
  other: { en: 'Other', el: 'Άλλο' },
  unclassifiable: { en: 'Unclassifiable', el: 'Αταξινόμητο' },
};
const BY_ID = new Map<string, CategoryDef>(CATEGORIES.map((c) => [c.id, c]));

export function isCategory(s: string): s is Category {
  return BY_ID.has(s);
}

/** Origin is derived from the Category, never set separately. */
export function originOf(category: string): Origin | null {
  return BY_ID.get(category)?.origin ?? null;
}

export function categoriesOfOrigin(origin: Origin): Category[] {
  return CATEGORIES.filter((c) => c.origin === origin).map((c) => c.id);
}

/** L3 agreement: L1's family is one of the Category's families. */
export function familyAgrees(category: string, family: string): boolean {
  return (
    (BY_ID.get(category)?.families as readonly string[] | undefined)?.includes(family) ?? false
  );
}

export const SEVERITIES = ['nuisance', 'hazard', 'dangerous'] as const;
export type Severity = (typeof SEVERITIES)[number];
export const RIDICULOUSNESS = ['mild', 'notable', 'legendary'] as const;
export type Ridiculousness = (typeof RIDICULOUSNESS)[number];

export const ATTRIBUTE_VALUES = ['yes', 'no', 'unsure'] as const;
export type AttributeValue = (typeof ATTRIBUTE_VALUES)[number];

/** Attributes v1: all public filters. Faces/plates are triage flags, not Attributes. */
export const ATTRIBUTES = [
  {
    id: 'on-sidewalk',
    question: 'Is the problem on a sidewalk or footpath?',
  },
  {
    id: 'on-roadway',
    question: 'Is the problem on the roadway where vehicles drive?',
  },
  {
    id: 'at-crossing',
    question: 'Is the problem at or next to a pedestrian crossing?',
  },
  {
    id: 'blocks-wheelchair-or-pram',
    question: 'Would it block or endanger a wheelchair or pram?',
  },
  {
    id: 'forces-walking-on-road',
    question: 'Does it force pedestrians to walk on the road?',
  },
  {
    id: 'vehicle-involved',
    question: 'Is a car, motorbike or scooter part of the problem?',
  },
  {
    id: 'standing-water',
    question: 'Is there standing water or flooding?',
  },
  {
    id: 'active-worksite',
    question: 'Is this an active or abandoned construction or works site?',
  },
  {
    id: 'night-photo',
    question: 'Was the photo taken at night or in darkness?',
  },
] as const;
export type AttributeId = (typeof ATTRIBUTES)[number]['id'];

export const ATTRIBUTE_LABELS: Record<AttributeId, Labels> = {
  'on-sidewalk': { en: 'On the sidewalk', el: 'Στο πεζοδρόμιο' },
  'on-roadway': { en: 'On the road', el: 'Στον δρόμο' },
  'at-crossing': { en: 'At a crossing', el: 'Σε διάβαση' },
  'blocks-wheelchair-or-pram': {
    en: 'Blocks a wheelchair or pram',
    el: 'Εμποδίζει αμαξίδιο ή καρότσι',
  },
  'forces-walking-on-road': {
    en: 'Forces walking on the road',
    el: 'Αναγκάζει περπάτημα στον δρόμο',
  },
  'vehicle-involved': { en: 'Vehicle involved', el: 'Εμπλέκεται όχημα' },
  'standing-water': { en: 'Standing water', el: 'Λιμνάζοντα νερά' },
  'active-worksite': { en: 'Works site', el: 'Εργοτάξιο' },
  'night-photo': { en: 'Night photo', el: 'Νυχτερινή φωτογραφία' },
};
export const ATTRIBUTE_IDS = ATTRIBUTES.map((a) => a.id) as [AttributeId, ...AttributeId[]];
