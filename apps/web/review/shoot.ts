// @feature Design Review (public-visual-design)
// One screen at every width, theme and Site Language: a screenshot and its measurements
// (sideways scrolling, tap targets under 24 px, axe-core violations, console errors, repeated
// page loads), written as <screen>/<lang>-<theme>-<width>.png and .json under OUT. Faults are
// recorded, never thrown, so one bad screen does not stop the run. REVIEW_WIDTHS, REVIEW_THEMES
// and REVIEW_LANGS narrow the set; REVIEW_DESIGN=1 also writes each shot as editable layers to
// design/<screen>.json for FigCraft (review/design-export.ts).
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import type { Browser, Page } from '@playwright/test';
import { signInAsOwner } from '../e2e/helpers';
import { DesignFile } from './design-export';
import { city, OUT } from './context';

export const WIDTHS = [320, 390, 768, 1440] as const;
export const THEMES = ['light', 'dark'] as const;
/** A comma list from the environment, kept to the allowed values; unset keeps them all. */
const narrow = <T extends string | number>(env: string | undefined, all: readonly T[]) => {
  const want = env
    ?.split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return want?.length ? all.filter((v) => want.includes(String(v))) : [...all];
};
const HEIGHT: Record<(typeof WIDTHS)[number], number> = {
  320: 640,
  390: 844,
  768: 1024,
  1440: 900,
};
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
/** Smallest tap target WCAG 2.2 (2.5.8, AA) accepts, in CSS px. */
const MIN_TARGET = 24;

export type Screen = {
  id: string;
  /** The address for a Site Language. */
  path: (lang: string) => string;
  owner?: boolean;
  /** Only the default Site Language (pages that do not depend on it). */
  oneLanguage?: boolean;
  /** Whole page (default) or only the viewport, for dialogs and panels. */
  fullPage?: boolean;
  /** Bring the screen into the state to capture (open a dialog, wait for the map). */
  prepare?: (page: Page) => Promise<void>;
};

export type Measurement = {
  screen: string;
  lang: string;
  theme: (typeof THEMES)[number];
  width: number;
  file: string;
  url: string;
  status: number | null;
  prepareError?: string;
  overflow: { scrollWidth: number; clientWidth: number; offenders: string[] } | null;
  smallTargets: { element: string; width: number; height: number }[];
  axe: { id: string; impact: string | null; help: string; nodes: number; targets: string[] }[];
  consoleErrors: string[];
  loads: number;
};

/** Runs in the page: horizontal overflow and the deepest elements past the right edge. */
function measureLayout(min: number) {
  const describe = (el: Element) => {
    const label =
      el.getAttribute('aria-label') ||
      el.getAttribute('data-testid') ||
      (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
    const cls = typeof el.className === 'string' ? el.className.split(' ')[0] : '';
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls ? '.' + cls : ''}${label ? ` "${label}"` : ''}`;
  };
  const root = document.documentElement;
  const clientWidth = root.clientWidth;
  const scrollWidth = root.scrollWidth;
  let overflow = null;
  if (scrollWidth > clientWidth) {
    const past = [...document.body.querySelectorAll('*')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.right > clientWidth + 1;
    });
    const deepest = past.filter((el) => !past.some((o) => o !== el && el.contains(o)));
    const counts = new Map<string, number>();
    for (const el of deepest) counts.set(describe(el), (counts.get(describe(el)) ?? 0) + 1);
    const offenders = [...counts].slice(0, 10).map(([d, n]) => (n > 1 ? `${d} ×${n}` : d));
    overflow = { scrollWidth, clientWidth, offenders };
  }

  const interactive = document.querySelectorAll(
    'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=checkbox],[role=radio],[role=tab],[role=menuitem],[role=switch],[role=option]',
  );
  const smallTargets: { element: string; width: number; height: number }[] = [];
  for (const el of interactive) {
    const r = el.getBoundingClientRect();
    // Visually hidden controls (file inputs behind a label) are not what the finger hits.
    if (r.width <= 1 || r.height <= 1) continue;
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || el.closest('[inert],[aria-hidden="true"]')) continue;
    // WCAG 2.5.8 exempts links inside a sentence.
    if (style.display === 'inline' && el.parentElement?.closest('p,li')) continue;
    if (r.width < min || r.height < min)
      smallTargets.push({
        element: describe(el),
        width: Math.round(r.width),
        height: Math.round(r.height),
      });
  }
  return { overflow, smallTargets };
}

/** Captures one screen in every combination; returns the measurements written. */
export async function shoot(browser: Browser, screen: Screen): Promise<Measurement[]> {
  const langs = screen.oneLanguage
    ? [city.defaultLanguage]
    : narrow(process.env.REVIEW_LANGS, city.languages);
  const results: Measurement[] = [];
  const dir = path.join(OUT, screen.id);
  mkdirSync(dir, { recursive: true });
  const design =
    process.env.REVIEW_DESIGN === '1' ? new DesignFile(path.join(OUT, 'design')) : null;

  for (const lang of langs)
    for (const theme of narrow(process.env.REVIEW_THEMES, THEMES))
      for (const width of narrow(process.env.REVIEW_WIDTHS, WIDTHS)) {
        const phone = width < 768;
        const context = await browser.newContext({
          viewport: { width, height: HEIGHT[width] },
          colorScheme: theme,
          isMobile: phone,
          hasTouch: phone,
          deviceScaleFactor: 1,
        });
        if (screen.owner) await signInAsOwner(context);
        const page = await context.newPage();
        const consoleErrors: string[] = [];
        page.on('console', (m) => {
          // Failed requests are recorded with their URL by the response handler below.
          if (m.type() === 'error' && !m.text().startsWith('Failed to load resource'))
            consoleErrors.push(m.text().slice(0, 300));
        });
        page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message.slice(0, 300)}`));
        page.on('response', (r) => {
          if (r.status() >= 400) consoleErrors.push(`${r.status()} ${r.url()}`);
        });
        let loads = 0;
        page.on('load', () => loads++);

        const name = `${lang}-${theme}-${width}`;
        const file = path.join(dir, `${name}.png`);
        let status: number | null = null;
        let prepareError: string | undefined;
        try {
          const res = await page.goto(screen.path(lang), { waitUntil: 'load' });
          status = res?.status() ?? null;
          // Short: the Turnstile widget and map tiles keep the network busy.
          await page.waitForLoadState('networkidle', { timeout: 3_000 }).catch(() => {});
          await screen.prepare?.(page);
        } catch (e) {
          prepareError = (e as Error).message.split('\n')[0];
        }
        // Long enough for a reload loop or a late layout shift to show.
        await page.waitForTimeout(1500);
        await page
          .screenshot({ path: file, fullPage: screen.fullPage ?? true, animations: 'disabled' })
          .catch((e: Error) => (prepareError ??= `screenshot: ${e.message.split('\n')[0]}`));

        const layout = await page.evaluate(measureLayout, MIN_TARGET).catch(() => null);
        if (design && !prepareError)
          await design
            .add(page, {
              screen: screen.id,
              frameName: `${screen.id} · ${lang} · ${theme} · ${width}`,
              theme,
              width,
              screenshot: file,
              fullPage: screen.fullPage ?? true,
            })
            .catch((e: Error) => consoleErrors.push(`design export: ${e.message.split('\n')[0]}`));
        const axe = await new AxeBuilder({ page })
          .withTags(AXE_TAGS)
          .analyze()
          .then((r) =>
            r.violations.map((v) => ({
              id: v.id,
              impact: v.impact ?? null,
              help: v.help,
              nodes: v.nodes.length,
              targets: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
            })),
          )
          .catch((e: Error) => [
            { id: 'axe-failed', impact: null, help: e.message, nodes: 0, targets: [] },
          ]);

        const m: Measurement = {
          screen: screen.id,
          lang,
          theme,
          width,
          file: path.relative(OUT, file),
          url: page.url(),
          status,
          ...(prepareError ? { prepareError } : {}),
          overflow: layout?.overflow ?? null,
          smallTargets: layout?.smallTargets ?? [],
          axe,
          consoleErrors,
          loads,
        };
        writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(m, null, 2));
        results.push(m);
        await context.close();
      }
  design?.write(screen.id);
  return results;
}
