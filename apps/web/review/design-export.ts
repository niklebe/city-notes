// @feature Design Review (public-visual-design)
// Turns a rendered page into editable design layers for FigCraft (.claude/skills/design-propose).
// The page is walked in the browser: boxes become frames, text becomes text layers with their
// styled runs, images and icons become image fills cropped from the screenshot. Flex and block
// stacks become auto layout only where the layout predicts the real positions; everything else
// keeps its measured place. Colours, spacing, radii and type sizes that equal a CSS token are
// bound to a variable of that name, so a change in the design names the token to change.
// Output: REST API file JSON (one page per screen, one frame per shot) plus images/<sha>.png,
// which FigCraft opens with open_file or appends with file.import.
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';
import sharp from 'sharp';

type Box = { x: number; y: number; width: number; height: number };
type Rgba = { r: number; g: number; b: number; a: number };
type Css = Record<string, string>;
type Run = { start: number; end: number; css: Css };
export type RawNode = {
  kind: 'frame' | 'text' | 'image';
  name: string;
  box: Box;
  css: Css;
  inFlow: boolean;
  children: RawNode[];
  text?: { characters: string; runs: Run[]; lines: number; lineHeight?: number };
  fontKey?: number;
};
type Walk = {
  root: RawNode;
  fonts: string[];
  tokens: Record<string, string>;
  scrollHeight: number;
};

const CSS_KEYS = [
  'display',
  'position',
  'flexDirection',
  'flexWrap',
  'justifyContent',
  'alignItems',
  'rowGap',
  'columnGap',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'borderTopWidth',
  'borderRightWidth',
  'borderBottomWidth',
  'borderLeftWidth',
  'borderTopColor',
  'borderTopStyle',
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomRightRadius',
  'borderBottomLeftRadius',
  'backgroundColor',
  'backgroundImage',
  'boxShadow',
  'opacity',
  'overflowX',
  'overflowY',
  'color',
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStyle',
  'lineHeight',
  'letterSpacing',
  'textAlign',
  'textTransform',
  'textDecorationLine',
] as const;

/** Runs in the page: the layer tree, the font stacks used, and the raw custom properties. */
function walkPage(cssKeys: readonly string[]): Walk {
  const fonts: string[] = [];
  const sx = window.scrollX;
  const sy = window.scrollY;
  const box = (r: DOMRect) => ({ x: r.left + sx, y: r.top + sy, width: r.width, height: r.height });
  const pick = (s: CSSStyleDeclaration) => {
    const o: Record<string, string> = {};
    for (const k of cssKeys) o[k] = (s as unknown as Record<string, string>)[k] ?? '';
    return o;
  };
  const fontKey = (el: Element, s: CSSStyleDeclaration) => {
    let i = fonts.indexOf(s.fontFamily);
    if (i < 0) {
      i = fonts.push(s.fontFamily) - 1;
      el.setAttribute('data-design-font', String(i));
    }
    return i;
  };
  // CSS modules: "Header-module__x1Y2__root" or "Header_root__x1Y2z" -> "Header.root".
  const cls = (c: string) =>
    c
      .replace(/^(.+?)-module__[\w-]+?__(.+)$/, '$1.$2')
      .replace(/^([A-Za-z0-9]+)_(.+)__[\w-]{5}$/, '$1.$2');
  const nameOf = (el: Element) => {
    const tag = el.tagName.toLowerCase();
    const c = typeof el.className === 'string' ? el.className.split(/\s+/).filter(Boolean) : [];
    const id = el.getAttribute('data-testid') ?? el.id;
    const label = el.getAttribute('aria-label');
    return [
      tag,
      ...c.slice(0, 2).map((x) => '.' + cls(x)),
      id ? `#${id}` : '',
      label ? `"${label}"` : '',
    ]
      .filter(Boolean)
      .join(' ');
  };
  const hidden = (s: CSSStyleDeclaration) =>
    s.display === 'none' ||
    s.visibility === 'hidden' ||
    s.visibility === 'collapse' ||
    Number(s.opacity) === 0;
  const hasVisuals = (s: CSSStyleDeclaration) =>
    (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') ||
    s.backgroundImage !== 'none' ||
    (s.borderTopStyle !== 'none' && parseFloat(s.borderTopWidth) > 0) ||
    parseFloat(s.borderBottomWidth) > 0 ||
    parseFloat(s.borderLeftWidth) > 0 ||
    parseFloat(s.borderRightWidth) > 0 ||
    s.boxShadow !== 'none';
  const isInlineContent = (n: Node): boolean => {
    if (n.nodeType === Node.TEXT_NODE) return true;
    if (n.nodeType !== Node.ELEMENT_NODE) return false;
    const el = n as Element;
    if (el.tagName === 'BR') return true;
    if (
      [
        'IMG',
        'SVG',
        'svg',
        'CANVAS',
        'VIDEO',
        'IFRAME',
        'INPUT',
        'TEXTAREA',
        'SELECT',
        'BUTTON',
      ].includes(el.tagName)
    )
      return false;
    const s = getComputedStyle(el);
    if (s.display !== 'inline' || hasVisuals(s)) return false;
    return [...el.childNodes].every(isInlineContent);
  };
  const isImage = (el: Element, s: CSSStyleDeclaration) =>
    ['IMG', 'CANVAS', 'VIDEO', 'IFRAME', 'svg'].includes(el.tagName) ||
    el instanceof SVGSVGElement ||
    /url\(/.test(s.backgroundImage);
  const collapse = (s: string, ws: string) => (ws.startsWith('pre') ? s : s.replace(/\s+/g, ' '));

  /** Consecutive inline content as one text layer, with a run per text node's style. */
  function textLayer(nodes: Node[], parent: Element, ps: CSSStyleDeclaration): RawNode | null {
    let characters = '';
    const runs: Run[] = [];
    const visit = (n: Node) => {
      if (n.nodeType === Node.ELEMENT_NODE) {
        if ((n as Element).tagName === 'BR') characters += '\n';
        else for (const c of n.childNodes) visit(c);
        return;
      }
      const owner = n.parentElement!;
      const s = getComputedStyle(owner);
      let t = collapse(n.textContent ?? '', s.whiteSpace);
      if (/[ \n]$/.test(characters) || !characters) t = t.replace(/^ /, '');
      if (!t) return;
      const start = characters.length;
      characters += t;
      runs.push({ start, end: characters.length, css: pick(s) });
      fontKey(owner, s);
    };
    nodes.forEach(visit);
    // ::before and ::after text (an arrow, a bullet) joins the text it stands beside, a space
    // standing in for the gap between them.
    const pseudo = (which: '::before' | '::after') => {
      const c = getComputedStyle(parent, which).content;
      const m = c.match(/^"((?:[^"\\]|\\.)*)"/);
      return m?.[1] ? m[1].replace(/\\(.)/g, '$1') : '';
    };
    const meaningful = [...parent.childNodes].filter(
      (n) => n.nodeType !== 3 || n.textContent?.trim(),
    );
    const after =
      meaningful[meaningful.length - 1] && nodes.includes(meaningful[meaningful.length - 1]!)
        ? pseudo('::after')
        : '';
    const before = meaningful[0] && nodes.includes(meaningful[0]) ? pseudo('::before') : '';
    if (before) {
      const add = before + ' ';
      characters = add + characters;
      for (const r of runs) {
        r.start += add.length;
        r.end += add.length;
      }
      runs.unshift({ start: 0, end: add.length, css: pick(getComputedStyle(parent, '::before')) });
    }
    if (after) {
      characters = characters.replace(/\s+$/, '');
      const start = characters.length;
      characters += ' ' + after;
      runs.push({ start, end: characters.length, css: pick(getComputedStyle(parent, '::after')) });
    }
    const trimmed = characters.replace(/\s+$/, '');
    if (!trimmed) return null;
    for (const r of runs) r.end = Math.min(r.end, trimmed.length);
    const range = document.createRange();
    range.setStartBefore(nodes[0]!);
    range.setEndAfter(nodes[nodes.length - 1]!);
    const rb = box(range.getBoundingClientRect());
    const lines = new Set(
      [...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)),
    ).size;
    // A text that fills its parent wraps at the parent's content width, so edits reflow as in
    // the page.
    const pb = box(parent.getBoundingClientRect());
    const pl = parseFloat(ps.paddingLeft) + parseFloat(ps.borderLeftWidth);
    const pr = parseFloat(ps.paddingRight) + parseFloat(ps.borderRightWidth);
    const only = [...parent.childNodes].every(
      (n) => nodes.includes(n) || (n.nodeType === 3 && !n.textContent?.trim()),
    );
    const flowBlock = only && !ps.display.includes('flex') && !ps.display.includes('grid');
    const b = flowBlock
      ? { x: pb.x + pl, y: rb.y, width: pb.width - pl - pr, height: rb.height }
      : rb;
    return {
      kind: 'text',
      name: nameOf(parent) + ' text',
      box: b,
      css: pick(ps),
      inFlow: true,
      children: [],
      text: {
        characters: trimmed,
        runs: runs.filter((r) => r.end > r.start),
        lines,
        lineHeight: rb.height / Math.max(lines, 1),
      },
      fontKey: fontKey(parent, ps),
    };
  }

  function walk(el: Element): RawNode[] {
    const s = getComputedStyle(el);
    if (s.display === 'contents') return [...el.children].flatMap(walk);
    if (hidden(s)) return [];
    const r = el.getBoundingClientRect();
    const inFlow = s.position !== 'absolute' && s.position !== 'fixed';
    if (r.width <= 1 && r.height <= 1 && s.overflowX !== 'visible') return []; // visually hidden
    if (isImage(el, s))
      return r.width > 0 && r.height > 0
        ? [{ kind: 'image', name: nameOf(el), box: box(r), css: pick(s), inFlow, children: [] }]
        : [];
    const node: RawNode = {
      kind: 'frame',
      name: nameOf(el),
      box: box(r),
      css: pick(s),
      inFlow,
      children: [],
    };
    if (
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement
    ) {
      const value =
        el instanceof HTMLSelectElement
          ? (el.selectedOptions[0]?.textContent ?? '')
          : el.value || el.placeholder || '';
      if (value.trim()) {
        const ph = !(el instanceof HTMLSelectElement) && !el.value;
        const tcss = pick(s);
        if (ph) tcss.color = getComputedStyle(el, '::placeholder').color;
        const pl = parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth);
        const pt = parseFloat(s.paddingTop) + parseFloat(s.borderTopWidth);
        const pr = parseFloat(s.paddingRight) + parseFloat(s.borderRightWidth);
        node.children.push({
          kind: 'text',
          name: ph ? 'placeholder' : 'value',
          box: {
            x: node.box.x + pl,
            y: node.box.y + pt,
            width: node.box.width - pl - pr,
            height: parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.3,
          },
          css: tcss,
          inFlow: false,
          children: [],
          text: { characters: value.trim(), runs: [], lines: 1 },
          fontKey: fontKey(el, s),
        });
      }
      return [node];
    }
    if (r.width === 0 && r.height === 0 && s.overflowX === 'visible') {
      // An empty box whose children still show (a positioned wrapper): lift them up.
      return [...el.children].flatMap(walk);
    }
    let group: Node[] = [];
    const flush = () => {
      if (group.length && group.some((n) => n.textContent?.trim())) {
        const t = textLayer(group, el, s);
        if (t) node.children.push(t);
      }
      group = [];
    };
    for (const c of el.childNodes) {
      if (isInlineContent(c)) group.push(c);
      else {
        flush();
        if (c.nodeType === Node.ELEMENT_NODE) node.children.push(...walk(c as Element));
      }
    }
    flush();
    // A plain wrapper around one text, with nothing of its own to show: the text itself.
    const pad = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'].some(
      (k) => parseFloat(node.css[k]!) > 0,
    );
    const only = node.children[0];
    if (
      node.children.length === 1 &&
      only!.kind === 'text' &&
      !hasVisuals(s) &&
      !pad &&
      inFlow &&
      Math.abs(only!.box.height - node.box.height) <= 2
    ) {
      const t = only!;
      t.name = node.name;
      t.box = node.box;
      t.inFlow = inFlow;
      return [t];
    }
    if (!node.children.length && !hasVisuals(s)) return [];
    return [node];
  }

  // Custom properties declared on :root, as written (resolved by the caller).
  const tokens: Record<string, string> = {};
  const rules = (list: CSSRuleList): CSSRule[] =>
    [...list].flatMap((r) =>
      'cssRules' in r && !(r instanceof CSSStyleRule)
        ? rules((r as CSSGroupingRule).cssRules)
        : [r],
    );
  for (const sheet of document.styleSheets) {
    let list: CSSRuleList;
    try {
      list = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of rules(list))
      if (rule instanceof CSSStyleRule && /(^|,)\s*:root\s*(,|$)/.test(rule.selectorText))
        for (const p of rule.style) if (p.startsWith('--')) tokens[p] = '';
  }
  const body = document.body;
  const root: RawNode = {
    kind: 'frame',
    name: 'body',
    box: {
      x: 0,
      y: 0,
      width: document.documentElement.clientWidth,
      height: document.documentElement.scrollHeight,
    },
    css: pick(getComputedStyle(body)),
    inFlow: true,
    children: [...body.children].flatMap(walk),
  };
  return { root, fonts, tokens, scrollHeight: document.documentElement.scrollHeight };
}

/** Runs in the page: each token's resolved value, as a colour or a length in px. */
function resolveTokens(names: string[]) {
  const probe = document.createElement('div');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  document.body.appendChild(probe);
  const out: Record<string, { color?: string; px?: number }> = {};
  const rootStyle = getComputedStyle(document.documentElement);
  for (const n of names) {
    const raw = rootStyle.getPropertyValue(n).trim();
    if (!raw || n.startsWith('--font')) continue;
    if (CSS.supports('color', raw) || /^(#|rgb|hsl|oklch|color\()/.test(raw)) {
      probe.style.color = `var(${n})`;
      out[n] = { color: getComputedStyle(probe).color };
    } else {
      probe.style.width = '';
      probe.style.width = `var(${n})`;
      const w = probe.getBoundingClientRect().width;
      if (
        probe.style.width &&
        Number.isFinite(w) &&
        CSS.supports('width', raw.replace(/env\([^)]*\)/g, '0px'))
      )
        out[n] = { px: w };
    }
  }
  probe.remove();
  return out;
}

// ---------- in Node: REST API file JSON ----------

const WEB = path.resolve(import.meta.dirname, '..');
let modules: Map<string, string> | null = null;
/**
 * Hashed CSS module class -> "<key>@<source file>", so a layer names the file to change. The
 * build keeps each module's { key: "<hash>_<key>" } table but not its path: a table is matched
 * to the source .module.css that declares the same classes.
 */
function cssModules() {
  if (modules) return modules;
  modules = new Map();
  const sources: { file: string; classes: Set<string> }[] = [];
  for (const dir of ['app', 'components'])
    for (const f of readdirSync(path.join(WEB, dir), { recursive: true }) as string[])
      if (f.endsWith('.module.css')) {
        const css = readFileSync(path.join(WEB, dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
        const classes = new Set([...css.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]!));
        sources.push({ file: path.join(dir, f).replace(/\.module\.css$/, ''), classes });
      }
  const chunks = path.join(WEB, '.next/server/chunks');
  let files: string[] = [];
  try {
    files = (readdirSync(chunks, { recursive: true }) as string[]).filter((f) => f.endsWith('.js'));
  } catch {
    return modules;
  }
  for (const f of files) {
    const js = readFileSync(path.join(chunks, f), 'utf8');
    for (const m of js.matchAll(/\.v\(\{((?:[\w$]+:"[\w-]+",?)+)\}\)/g)) {
      const pairs = [...m[1]!.matchAll(/([\w$]+):"([\w-]+)"/g)].map((p) => [p[1]!, p[2]!] as const);
      if (!pairs.length || !pairs.every(([k, v]) => v.endsWith('_' + k))) continue;
      const keys = pairs.map(([k]) => k);
      const src = sources
        .filter((s) => keys.every((k) => s.classes.has(k)))
        .sort((a, b) => a.classes.size - b.classes.size)[0];
      if (src) for (const [k, v] of pairs) modules.set(v, `${k}@${src.file}`);
    }
  }
  return modules;
}
const readable = (name: string) =>
  name.replace(/\.([\w-]+)/g, (all, c: string) => {
    const hit = cssModules().get(c);
    return hit ? '.' + hit : all;
  });

const alias = (id: string) => ({ type: 'VARIABLE_ALIAS', id });
const num = (v: string | undefined) => (v ? parseFloat(v) || 0 : 0);
function rgba(v: string | undefined): Rgba | null {
  const srgb = v?.match(/color\(srgb ([^)]+)\)/);
  if (srgb) {
    const [r, g, b, a = '1'] = srgb[1]!.split(/[ /]+/).filter(Boolean);
    const c = { r: num(r), g: num(g), b: num(b), a: parseFloat(a) };
    return c.a > 0 ? c : null;
  }
  const m = v?.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const [r, g, b, a = '1'] = m[1]!.split(/[ ,/]+/).filter(Boolean);
  const c = { r: num(r) / 255, g: num(g) / 255, b: num(b) / 255, a: parseFloat(a) };
  return c.a > 0 ? c : null;
}
const sameColor = (a: Rgba, b: Rgba) =>
  Math.abs(a.r - b.r) < 0.002 &&
  Math.abs(a.g - b.g) < 0.002 &&
  Math.abs(a.b - b.b) < 0.002 &&
  Math.abs(a.a - b.a) < 0.01;

/** The design file one capture run builds: variables shared, a page per screen. */
export class DesignFile {
  private pages = new Map<string, { frames: unknown[]; nextX: number }>();
  private colorVars = new Map<string, { id: string; values: Record<string, Rgba> }>();
  private floatVars = new Map<string, { id: string; values: Record<string, number> }>();
  private widths = new Set<string>();
  private seq = 0;
  private images = new Set<string>();

  constructor(private dir: string) {
    mkdirSync(path.join(dir, 'images'), { recursive: true });
  }

  private id() {
    return `1:${++this.seq}`;
  }

  /** Exports the page as it is now as one frame on the screen's page. */
  async add(
    page: Page,
    o: {
      screen: string;
      frameName: string;
      theme: 'light' | 'dark';
      width: number;
      screenshot: string;
      fullPage: boolean;
    },
  ) {
    const walk = await page.evaluate(walkPage, CSS_KEYS);
    // Token values in both themes (the colours) and at this width (the Utopia sizes).
    const names = Object.keys(walk.tokens);
    const other = o.theme === 'light' ? 'dark' : 'light';
    const now = await page.evaluate(resolveTokens, names);
    await page.emulateMedia({ colorScheme: other });
    const flipped = await page.evaluate(resolveTokens, names);
    await page.emulateMedia({ colorScheme: o.theme });
    const w = String(o.width);
    this.widths.add(w);
    for (const n of names) {
      const name = n.slice(2);
      const a = now[n];
      const b = flipped[n];
      if (a?.color && b?.color) {
        const v = this.colorVars.get(name) ?? {
          id: `VariableID:c${this.colorVars.size + 1}`,
          values: {},
        };
        v.values[o.theme] = rgba(a.color) ?? { r: 0, g: 0, b: 0, a: 0 };
        v.values[other] = rgba(b.color) ?? { r: 0, g: 0, b: 0, a: 0 };
        this.colorVars.set(name, v);
      } else if (a?.px !== undefined) {
        const v = this.floatVars.get(name) ?? {
          id: `VariableID:f${this.floatVars.size + 1}`,
          values: {},
        };
        v.values[w] = Math.round(a.px * 100) / 100;
        this.floatVars.set(name, v);
      }
    }
    const fonts = await this.platformFonts(page, walk.fonts.length);

    const shot = sharp(o.screenshot);
    const meta = await shot.metadata();
    const height = o.fullPage
      ? (meta.height ?? walk.scrollHeight)
      : (meta.height ?? walk.root.box.height);
    const ctx = {
      theme: o.theme,
      width: w,
      fonts,
      screenshot: o.screenshot,
      shotW: meta.width ?? o.width,
      shotH: meta.height ?? height,
    };
    const pageEntry = this.pages.get(o.screen) ?? { frames: [], nextX: 0 };
    const dx = pageEntry.nextX;
    walk.root.box = { x: 0, y: 0, width: o.width, height };
    walk.root.name = o.frameName;
    const frame = await this.convert(walk.root, ctx, dx, null);
    Object.assign(frame, {
      clipsContent: true,
      layoutSizingHorizontal: 'FIXED',
      layoutSizingVertical: 'FIXED',
      explicitVariableModes: {
        'VariableCollectionId:color': o.theme,
        'VariableCollectionId:utopia': w,
      },
    });
    // The page's own background shows behind everything.
    const bg = rgba(walk.root.css.backgroundColor);
    if (bg && !(frame as { fills: unknown[] }).fills.length)
      (frame as { fills: unknown[] }).fills = [this.solid(bg, ctx)];
    pageEntry.frames.push(frame);
    pageEntry.nextX = dx + o.width + 80;
    this.pages.set(o.screen, pageEntry);
  }

  /** The font Chromium really drew for each font stack (system-ui is a different font on every machine). */
  private async platformFonts(page: Page, n: number) {
    const out: string[] = [];
    const cdp = await page.context().newCDPSession(page);
    try {
      await cdp.send('DOM.enable');
      await cdp.send('CSS.enable');
      const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
      for (let i = 0; i < n; i++) {
        const { nodeId } = await cdp.send('DOM.querySelector', {
          nodeId: root.nodeId,
          selector: `[data-design-font="${i}"]`,
        });
        let family = 'Noto Sans';
        if (nodeId) {
          const r = await cdp.send('CSS.getPlatformFontsForNode', { nodeId }).catch(() => null);
          const best = r?.fonts.sort((a, b) => b.glyphCount - a.glyphCount)[0];
          if (best) family = best.familyName;
        }
        out.push(family);
      }
    } finally {
      await cdp.detach().catch(() => {});
    }
    return out;
  }

  private solid(c: Rgba, ctx: { theme: string }) {
    const paint: Record<string, unknown> = { type: 'SOLID', color: { ...c, a: 1 }, opacity: c.a };
    const v = this.matchColor(c, ctx.theme);
    if (v) paint.boundVariables = { color: alias(v) };
    return paint;
  }

  private matchColor(c: Rgba, theme: string) {
    for (const [, v] of this.colorVars)
      if (v.values[theme] && sameColor(v.values[theme]!, c)) return v.id;
    return null;
  }

  private matchFloat(px: number, width: string, prefixes: string[]) {
    if (px <= 0) return null;
    for (const p of prefixes)
      for (const [name, v] of this.floatVars)
        if (
          name.startsWith(p) &&
          v.values[width] !== undefined &&
          Math.abs(v.values[width]! - px) < 0.05
        )
          return v.id;
    return null;
  }

  private textStyle(css: Css, ctx: { fonts: string[] }, fontKey: number | undefined) {
    const fs = num(css.fontSize);
    const lh = css.lineHeight === 'normal' ? undefined : num(css.lineHeight);
    const tt = css.textTransform;
    const deco = css.textDecorationLine ?? '';
    return {
      fontFamily: ctx.fonts[fontKey ?? 0] ?? 'Noto Sans',
      fontWeight: num(css.fontWeight) || 400,
      italic: css.fontStyle === 'italic',
      fontSize: fs,
      ...(lh ? { lineHeightPx: lh, lineHeightUnit: 'PIXELS' } : {}),
      letterSpacing: css.letterSpacing === 'normal' ? 0 : num(css.letterSpacing),
      textAlignHorizontal:
        { center: 'CENTER', right: 'RIGHT', end: 'RIGHT', justify: 'JUSTIFIED' }[css.textAlign!] ??
        'LEFT',
      textCase: { uppercase: 'UPPER', lowercase: 'LOWER', capitalize: 'TITLE' }[tt!] ?? 'ORIGINAL',
      textDecoration: deco.includes('underline')
        ? 'UNDERLINE'
        : deco.includes('line-through')
          ? 'STRIKETHROUGH'
          : 'NONE',
      textAutoResize: 'HEIGHT',
    };
  }

  private async crop(
    b: Box,
    dx: number,
    ctx: { screenshot: string; shotW: number; shotH: number },
  ) {
    const left = Math.max(0, Math.round(b.x));
    const top = Math.max(0, Math.round(b.y));
    const width = Math.min(ctx.shotW - left, Math.round(b.width));
    const height = Math.min(ctx.shotH - top, Math.round(b.height));
    if (width <= 0 || height <= 0) return null;
    const png = await sharp(ctx.screenshot).extract({ left, top, width, height }).png().toBuffer();
    const ref = createHash('sha1').update(png).digest('hex').slice(0, 20);
    if (!this.images.has(ref)) {
      writeFileSync(path.join(this.dir, 'images', `${ref}.png`), png);
      this.images.add(ref);
    }
    void dx;
    return ref;
  }

  private async convert(
    n: RawNode,
    ctx: {
      theme: string;
      width: string;
      fonts: string[];
      screenshot: string;
      shotW: number;
      shotH: number;
    },
    dx: number,
    parent: RawNode | null,
  ): Promise<Record<string, unknown>> {
    const c = n.css;
    const base: Record<string, unknown> = {
      id: this.id(),
      name: readable(n.name),
      absoluteBoundingBox: {
        x: n.box.x + dx,
        y: n.box.y,
        width: Math.max(n.box.width, 0.01),
        height: Math.max(n.box.height, 0.01),
      },
    };
    if (parent && !n.inFlow) base.layoutPositioning = 'ABSOLUTE';
    const opacity = num(c.opacity || '1');
    if (opacity < 1) base.opacity = opacity;
    const bound: Record<string, unknown> = {};

    if (n.kind === 'text') {
      const style = this.textStyle(c, ctx, n.fontKey);
      // line-height: normal is the font's own spacing, which differs between renderers: use
      // what Chromium drew.
      if (!('lineHeightPx' in style) && n.text!.lineHeight)
        Object.assign(style, {
          lineHeightPx: Math.round(n.text!.lineHeight * 100) / 100,
          lineHeightUnit: 'PIXELS',
        });
      const fill = rgba(c.color);
      const table: Record<string, unknown> = {};
      const keys: string[] = [];
      const overrides: number[] = [];
      const baseKey = JSON.stringify([
        c.color,
        c.fontWeight,
        c.fontStyle,
        c.textDecorationLine,
        c.fontSize,
        c.textTransform,
      ]);
      for (const r of n.text!.runs) {
        const k = JSON.stringify([
          r.css.color,
          r.css.fontWeight,
          r.css.fontStyle,
          r.css.textDecorationLine,
          r.css.fontSize,
          r.css.textTransform,
        ]);
        let idx = 0;
        if (k !== baseKey) {
          idx = keys.indexOf(k) + 1;
          if (!idx) {
            keys.push(k);
            idx = keys.length;
            const rs = this.textStyle(r.css, ctx, n.fontKey);
            const rf = rgba(r.css.color);
            table[String(idx)] = {
              fontWeight: rs.fontWeight,
              italic: rs.italic,
              fontSize: rs.fontSize,
              textDecoration: rs.textDecoration,
              textCase: rs.textCase,
              ...(rf ? { fills: [this.solid(rf, ctx)] } : {}),
            };
          }
        }
        for (let i = r.start; i < r.end; i++) overrides[i] = idx;
      }
      for (let i = 0; i < overrides.length; i++) overrides[i] ??= 0;
      // One line in the page stays one line: a fixed width would wrap it on the slightest
      // difference in text measurement between Chromium and FigCraft.
      if (n.text!.lines <= 1) style.textAutoResize = 'WIDTH_AND_HEIGHT';
      const fsVar = this.matchFloat(style.fontSize, ctx.width, ['step-']);
      if (fsVar) bound.fontSize = [alias(fsVar)];
      return {
        ...base,
        type: 'TEXT',
        characters: n.text!.characters,
        style,
        fills: fill ? [this.solid(fill, ctx)] : [],
        ...(keys.length ? { characterStyleOverrides: overrides, styleOverrideTable: table } : {}),
        ...(Object.keys(bound).length ? { boundVariables: bound } : {}),
      };
    }

    // Box visuals shared by frames and images.
    const fills: unknown[] = [];
    const bg = rgba(c.backgroundColor);
    if (bg) fills.push(this.solid(bg, ctx));
    const radii = [
      c.borderTopLeftRadius,
      c.borderTopRightRadius,
      c.borderBottomRightRadius,
      c.borderBottomLeftRadius,
    ].map(num);
    if (radii.some((r) => r > 0)) {
      if (radii.every((r) => r === radii[0])) {
        base.cornerRadius = radii[0];
        const rv = this.matchFloat(radii[0]!, ctx.width, ['radius-', 'space-']);
        if (rv)
          bound.topLeftRadius =
            bound.topRightRadius =
            bound.bottomLeftRadius =
            bound.bottomRightRadius =
              alias(rv);
      } else base.rectangleCornerRadii = radii;
    }
    const bw = [c.borderTopWidth, c.borderRightWidth, c.borderBottomWidth, c.borderLeftWidth].map(
      num,
    );
    const bc = rgba(c.borderTopColor);
    if (bc && bw.some((x) => x > 0) && c.borderTopStyle !== 'none') {
      base.strokes = [this.solid(bc, ctx)];
      base.strokeAlign = 'INSIDE';
      base.strokeWeight = Math.max(...bw);
      if (!bw.every((x) => x === bw[0]))
        base.individualStrokeWeights = { top: bw[0], right: bw[1], bottom: bw[2], left: bw[3] };
    }
    const effects = shadows(c.boxShadow);
    if (effects.length) base.effects = effects;

    if (n.kind === 'image') {
      const ref = await this.crop(n.box, dx, ctx);
      return {
        ...base,
        type: 'RECTANGLE',
        fills: ref ? [{ type: 'IMAGE', scaleMode: 'FILL', imageRef: ref }] : fills,
        ...(Object.keys(bound).length ? { boundVariables: bound } : {}),
      };
    }

    const children: Record<string, unknown>[] = [];
    for (const ch of n.children) children.push(await this.convert(ch, ctx, dx, n));
    const frame: Record<string, unknown> = {
      ...base,
      type: 'FRAME',
      fills,
      clipsContent: c.overflowX !== 'visible' || c.overflowY !== 'visible',
      children,
    };
    const layout = autoLayout(n);
    if (layout) {
      Object.assign(frame, layout.frame);
      for (const [i, s] of layout.childSizing.entries()) Object.assign(children[i]!, s);
      const sv = (k: string, prefixes = ['space-']) => {
        const v = this.matchFloat(layout.frame[k] as number, ctx.width, prefixes);
        if (v) bound[k] = alias(v);
      };
      sv('itemSpacing');
      if (layout.frame.counterAxisSpacing) sv('counterAxisSpacing');
      for (const k of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']) sv(k);
    }
    if (parent) {
      frame.layoutSizingHorizontal ??= 'FIXED';
      frame.layoutSizingVertical ??= 'FIXED';
    }
    if (Object.keys(bound).length) frame.boundVariables = bound;
    return frame;
  }

  write(name: string) {
    const collections = {
      'VariableCollectionId:color': {
        id: 'VariableCollectionId:color',
        name: 'color',
        modes: [
          { modeId: 'light', name: 'light' },
          { modeId: 'dark', name: 'dark' },
        ],
        defaultModeId: 'light',
        variableIds: [...this.colorVars.values()].map((v) => v.id),
      },
      'VariableCollectionId:utopia': {
        id: 'VariableCollectionId:utopia',
        name: 'utopia',
        modes: [...this.widths].sort((a, b) => +a - +b).map((w) => ({ modeId: w, name: w })),
        defaultModeId: [...this.widths].sort((a, b) => +a - +b)[0] ?? '390',
        variableIds: [...this.floatVars.values()].map((v) => v.id),
      },
    };
    const variables: Record<string, unknown> = {};
    for (const [name, v] of this.colorVars)
      variables[v.id] = {
        id: v.id,
        name,
        variableCollectionId: 'VariableCollectionId:color',
        resolvedType: 'COLOR',
        valuesByMode: v.values,
        scopes: ['ALL_SCOPES'],
      };
    for (const [name, v] of this.floatVars)
      variables[v.id] = {
        id: v.id,
        name,
        variableCollectionId: 'VariableCollectionId:utopia',
        resolvedType: 'FLOAT',
        valuesByMode: v.values,
        scopes: ['ALL_SCOPES'],
      };
    let p = 0;
    const doc = {
      name,
      schemaVersion: 0,
      components: {},
      meta: { variableCollections: collections, variables },
      document: {
        id: '0:0',
        name: 'Document',
        type: 'DOCUMENT',
        children: [...this.pages].map(([screen, pg]) => ({
          id: `0:${++p}`,
          name: screen,
          type: 'CANVAS',
          backgroundColor: { r: 0.85, g: 0.85, b: 0.85, a: 1 },
          children: pg.frames,
        })),
      },
    };
    const file = path.join(this.dir, `${name}.json`);
    writeFileSync(file, JSON.stringify(doc));
    return file;
  }
}

/** box-shadow to drop and inner shadows (px lengths only). */
function shadows(v: string | undefined) {
  if (!v || v === 'none') return [];
  return v
    .split(/,(?![^(]*\))/)
    .map((s) => {
      const colorText = s.match(/(rgba?|color)\([^)]+\)/)?.[0];
      const color = rgba(colorText);
      const lens = (s.replace(colorText ?? '', '').match(/-?[\d.]+px/g) ?? []).map(num);
      if (!color || lens.length < 2) return null;
      return {
        type: s.includes('inset') ? 'INNER_SHADOW' : 'DROP_SHADOW',
        visible: true,
        color,
        offset: { x: lens[0], y: lens[1] },
        radius: lens[2] ?? 0,
        spread: lens[3] ?? 0,
        blendMode: 'NORMAL',
      };
    })
    .filter(Boolean);
}

/**
 * Auto layout for a flex or block container, but only when it predicts every in-flow child's
 * position to a pixel; otherwise null (the children keep their measured places).
 */
function autoLayout(n: RawNode) {
  const c = n.css;
  const flow = n.children.map((ch, i) => ({ ch, i })).filter(({ ch }) => ch.inFlow);
  if (!flow.length) return null;
  const flex = c.display === 'flex' || c.display === 'inline-flex';
  const block = c.display === 'block' || c.display === 'flow-root' || c.display === 'list-item';
  if (!flex && !block) return null;
  const horizontal = flex && c.flexDirection?.startsWith('row');
  if (flex && c.flexDirection?.endsWith('reverse')) return null;
  const pad = {
    top: num(c.paddingTop) + num(c.borderTopWidth),
    right: num(c.paddingRight) + num(c.borderRightWidth),
    bottom: num(c.paddingBottom) + num(c.borderBottomWidth),
    left: num(c.paddingLeft) + num(c.borderLeftWidth),
  };
  const B = n.box;
  const rel = flow.map(({ ch }) => ({
    x: ch.box.x - B.x,
    y: ch.box.y - B.y,
    w: ch.box.width,
    h: ch.box.height,
  }));
  const main = (r: (typeof rel)[0]) => (horizontal ? { p: r.x, s: r.w } : { p: r.y, s: r.h });
  const cross = (r: (typeof rel)[0]) => (horizontal ? { p: r.y, s: r.h } : { p: r.x, s: r.w });
  const innerMain = horizontal ? B.width - pad.left - pad.right : B.height - pad.top - pad.bottom;
  const innerCross = horizontal ? B.height - pad.top - pad.bottom : B.width - pad.left - pad.right;
  const startMain = horizontal ? pad.left : pad.top;
  const startCross = horizontal ? pad.top : pad.left;
  const near = (a: number, b: number) => Math.abs(a - b) <= 1.5;
  const wrap = flex && c.flexWrap === 'wrap';

  if (wrap) {
    if (!horizontal) return null;
    // Rows from the measured positions: children sharing a top.
    const gap = num(c.columnGap);
    const rowGap = num(c.rowGap);
    let x = startMain;
    let y = startCross;
    let rowH = 0;
    for (const r of rel) {
      if (x > startMain && x + r.w > startMain + innerMain + 0.5) {
        y += rowH + rowGap;
        x = startMain;
        rowH = 0;
      }
      if (!near(r.x, x) || !near(r.y, y)) return null;
      x += r.w + gap;
      rowH = Math.max(rowH, r.h);
    }
    return {
      frame: {
        layoutMode: 'HORIZONTAL',
        layoutWrap: 'WRAP',
        itemSpacing: gap,
        counterAxisSpacing: rowGap,
        primaryAxisAlignItems: 'MIN',
        counterAxisAlignItems: 'MIN',
        paddingTop: pad.top,
        paddingRight: pad.right,
        paddingBottom: pad.bottom,
        paddingLeft: pad.left,
      } as Record<string, unknown>,
      childSizing: sizingFor(
        n,
        flow,
        () => 'FIXED',
        () => 'FIXED',
      ),
    };
  }

  // The gap: the CSS gap for flex, else the first measured spacing (and it must be the same
  // between every pair).
  let gap = flex ? num(horizontal ? c.columnGap : c.rowGap) : 0;
  if (!flex && rel.length > 1) gap = main(rel[1]!).p - (main(rel[0]!).p + main(rel[0]!).s);
  if (gap < -0.5) return null;
  const total = rel.reduce((t, r) => t + main(r).s, 0);
  let free = innerMain - total - gap * (rel.length - 1);
  let primary = 'MIN';
  let offset = 0;
  const jc = flex ? c.justifyContent : 'normal';
  if (jc === 'center') [primary, offset] = ['CENTER', free / 2];
  else if (jc === 'flex-end' || jc === 'end') [primary, offset] = ['MAX', free];
  else if (jc === 'space-between' && rel.length > 1) {
    primary = 'SPACE_BETWEEN';
    gap += free / (rel.length - 1);
    free = 0;
  } else if (!['normal', 'flex-start', 'start', 'space-between'].includes(jc!)) return null;
  if (block) {
    // A block's height is its content: nothing to place but the stack itself.
    offset = 0;
  }
  let p = startMain + offset;
  for (const r of rel) {
    if (!near(main(r).p, p)) return null;
    p += main(r).s + gap;
  }
  const ai = flex ? c.alignItems : 'stretch';
  let counter = 'MIN';
  const fill: boolean[] = [];
  for (const r of rel) {
    const k = cross(r);
    const stretched = near(k.s, innerCross) && near(k.p, startCross);
    fill.push(stretched && (ai === 'stretch' || ai === 'normal'));
    let want = startCross;
    if (ai === 'center') want = startCross + (innerCross - k.s) / 2;
    else if (ai === 'flex-end' || ai === 'end') want = startCross + innerCross - k.s;
    else if (ai === 'baseline') continue;
    if (!near(k.p, want)) return null;
  }
  counter = { center: 'CENTER', 'flex-end': 'MAX', end: 'MAX', baseline: 'BASELINE' }[ai!] ?? 'MIN';
  const fillCross = (i: number) => (fill[i] ? 'FILL' : 'FIXED');
  return {
    frame: {
      layoutMode: horizontal ? 'HORIZONTAL' : 'VERTICAL',
      itemSpacing: Math.round(gap * 100) / 100,
      primaryAxisAlignItems: primary,
      counterAxisAlignItems: counter,
      paddingTop: pad.top,
      paddingRight: pad.right,
      paddingBottom: pad.bottom,
      paddingLeft: pad.left,
    } as Record<string, unknown>,
    childSizing: sizingFor(
      n,
      flow,
      (i) => (horizontal ? 'FIXED' : fillCross(i)),
      (i) => (horizontal ? fillCross(i) : 'FIXED'),
    ),
  };
}

function sizingFor(
  n: RawNode,
  flow: { ch: RawNode; i: number }[],
  h: (k: number) => string,
  v: (k: number) => string,
) {
  const out = new Map<number, Record<string, string>>();
  flow.forEach(({ ch, i }, k) => {
    const s = { layoutSizingHorizontal: h(k), layoutSizingVertical: v(k) };
    // A text's height follows its content.
    if (ch.kind === 'text') {
      s.layoutSizingVertical = 'HUG';
      if ((ch.text?.lines ?? 2) <= 1 && s.layoutSizingHorizontal === 'FIXED')
        s.layoutSizingHorizontal = 'HUG';
    }
    out.set(i, s);
  });
  void n;
  return out;
}
