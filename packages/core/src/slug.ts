// @feature City Note Places (city-note-places)

/** A URL-safe slug of a Latin-script name; empty when nothing Latin is left. */
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
