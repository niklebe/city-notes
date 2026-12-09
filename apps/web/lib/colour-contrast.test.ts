// @feature Map And List Browsing (browse-map-and-list)
// Every text colour keeps 4.5:1 against what it is written on, in both themes (ADR 0024).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CLUSTER_TEXT_COLOR, ORIGIN_COLORS } from './map-style';
import { BACKGROUND } from './theme-colors';

const css = readFileSync(path.resolve(import.meta.dirname, '../app/globals.css'), 'utf8');
const tokens = (block: string) =>
  Object.fromEntries(
    [...block.matchAll(/--(color-[a-z-]+):\s*(#[0-9a-f]{6});/g)].map((m) => [m[1]!, m[2]!]),
  );
const [light, dark] = css.split('@media (prefers-color-scheme: dark)') as [string, string];
const themes = { light: tokens(light), dark: { ...tokens(light), ...tokens(dark) } };

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

const PAIRS: [text: string, on: string][] = [
  ...['text', 'muted', 'accent', 'danger'].flatMap((t): [string, string][] => [
    [t, 'bg'],
    [t, 'surface'],
  ]),
  ['accent-contrast', 'accent'],
  ['bg', 'text'],
  ...['ink', 'ink-muted', 'ink-accent', 'ink-danger'].flatMap((t): [string, string][] => [
    [t, 'paper'],
    [t, 'paper-shade'],
  ]),
];

describe.each(Object.entries(themes))('%s theme', (_, theme) => {
  it.each(PAIRS)('%s on %s', (text, on) => {
    expect(contrast(theme[`color-${text}`]!, theme[`color-${on}`]!)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('cluster counts', () => {
  it.each(Object.entries(ORIGIN_COLORS))('are legible on %s', (_, color) => {
    expect(contrast(CLUSTER_TEXT_COLOR, color)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('colours written twice', () => {
  it('has the same Origin colours in CSS and on the map', () => {
    const cssOrigin = Object.fromEntries(
      [...css.matchAll(/--origin-([a-z]+):\s*(#[0-9a-f]{6});/g)].map((m) => [m[1]!, m[2]!]),
    );
    expect(cssOrigin).toEqual({
      neglect: ORIGIN_COLORS.neglect,
      misuse: ORIGIN_COLORS.misuse,
      municipal: ORIGIN_COLORS['municipal-made'],
      none: ORIGIN_COLORS.none,
    });
  });

  it('has the page background as the manifest and theme colour', () => {
    expect(BACKGROUND).toEqual({
      light: themes.light['color-bg'],
      dark: themes.dark['color-bg'],
    });
  });
});
