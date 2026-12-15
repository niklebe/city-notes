#!/usr/bin/env node
// @feature Design Review (public-visual-design)
// What a design proposal changes (.claude/skills/design-propose): compares the proposal frame with
// the baseline frame of the same page of a change's mockup, layer by layer, and lists every change
// with the token it uses, ready to turn into an OpenSpec change.
//
//   figcraft-cli convert design/<change>.figcraft /tmp/design.json
//   node design-diff.mjs /tmp/design.json --page note-page [--proposal "proposal B"]
//
// Layers are matched by their path of names (and their place among same-named siblings), so a
// renamed or re-parented layer shows as removed and added. Positions and sizes that auto layout
// works out are not reported, only those set by hand. Writes Markdown to stdout.
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const file = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
const pageName = opt('--page');
const proposalPrefix = opt('--proposal') ?? 'proposal';
if (!file || !pageName) {
  console.error(
    'usage: design-diff.mjs <design.json> --page "<page name>" [--proposal "<frame name prefix>"]',
  );
  process.exit(2);
}

const doc = JSON.parse(readFileSync(file, 'utf8'));
const nodes = doc.nodes;
const vars = new Map((doc.variables?.variables ?? []).map((v) => [v.id, v]));
const page = Object.values(nodes).find((n) => n.type === 'page' && n.name === pageName);
if (!page) {
  const pages = Object.values(nodes)
    .filter((n) => n.type === 'page')
    .map((n) => n.name);
  console.error(`no page "${pageName}"; pages: ${pages.join(', ')}`);
  process.exit(1);
}
const frames = (page.children ?? []).map((id) => nodes[id]);
const proposal = frames.find((f) => f.name.startsWith(proposalPrefix));
// The baseline of the same shot (width, theme, language) when the page has several.
const shot = proposal?.name.split(' · ').slice(-3).join(' · ');
const baseline =
  frames.find((f) => f.name.startsWith('baseline') && f.name.endsWith(shot)) ??
  frames.find((f) => f.name.startsWith('baseline'));
if (!baseline || !proposal) {
  console.error(
    `page needs a "baseline …" and a "${proposalPrefix} …" frame; found: ${frames.map((f) => f.name).join(', ')}`,
  );
  process.exit(1);
}

/** path key -> node, for one frame's tree. */
function index(root) {
  const out = new Map();
  const walk = (n, key, trail, parentKey = null) => {
    out.set(key, { n, trail, parentKey });
    const seen = new Map();
    for (const id of n.children ?? []) {
      const c = nodes[id];
      const k = seen.get(c.name) ?? 0;
      seen.set(c.name, k + 1);
      walk(c, `${key}/${c.name}#${k}`, [...trail, c.name], key);
    }
  };
  walk(root, '', []);
  return out;
}

const hex = (c) =>
  c
    ? '#' +
      [c.r, c.g, c.b]
        .map((x) =>
          Math.round(x * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
        .toUpperCase() +
      (c.a < 1 ? ` α${+c.a.toFixed(2)}` : '')
    : '';
const varName = (id) => (id ? (vars.get(id)?.name ?? id) : null);
const paint = (p) =>
  p.type === 'solid' ? hex(p.color) + (p.opacity < 1 ? ` @${+p.opacity.toFixed(2)}` : '') : p.type;
const paints = (list) =>
  (list ?? [])
    .filter((p) => p.visible !== false)
    .map(paint)
    .join(', ') || 'none';
const r2 = (x) => (typeof x === 'number' ? +x.toFixed(2) : x);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const short = (v) => {
  const s = JSON.stringify(v, (k, x) => r2(x));
  return s && s.length > 160 ? s.slice(0, 157) + '…' : s;
};
/** A value with the token bound to it, if any: "18 (space-s)". */
const withToken = (v, id) => `${v}${id ? ` (${varName(id)})` : ' (no token)'}`;

const IGNORE = new Set([
  'id',
  'parent',
  'children',
  'name',
  'transform',
  'width',
  'height',
  'bound',
  'locked',
  'image_ref',
]);

function compare(a, b) {
  const lines = [];
  const ab = a.bound ?? {};
  const bb = b.bound ?? {};
  // Fills and strokes, with their tokens.
  for (const [k, bk] of [
    ['fills', 'fill'],
    ['strokes', 'stroke'],
  ])
    if (!same(a[k], b[k]) || ab[bk] !== bb[bk])
      lines.push(`${bk}: ${withToken(paints(a[k]), ab[bk])} → ${withToken(paints(b[k]), bb[bk])}`);
  // Other bindings (gap, padding, radius, font size …) whose token changed.
  for (const k of new Set([...Object.keys(ab), ...Object.keys(bb)]))
    if (!['fill', 'stroke'].includes(k) && ab[k] !== bb[k])
      lines.push(`${k} token: ${varName(ab[k]) ?? 'none'} → ${varName(bb[k]) ?? 'none'}`);
  // Text.
  if (a.characters !== b.characters)
    lines.push(`text: ${JSON.stringify(a.characters)} → ${JSON.stringify(b.characters)}`);
  if (a.style || b.style)
    for (const k of new Set([...Object.keys(a.style ?? {}), ...Object.keys(b.style ?? {})]))
      if (!same(a.style?.[k], b.style?.[k]))
        lines.push(
          `${k}: ${short(a.style?.[k])} → ${short(b.style?.[k])}${k === 'font_size' ? ` (token ${varName(bb.fontSize) ?? 'none'})` : ''}`,
        );
  // Auto layout of the layer itself.
  if (a.layout || b.layout)
    for (const k of new Set([...Object.keys(a.layout ?? {}), ...Object.keys(b.layout ?? {})]))
      if (!same(a.layout?.[k], b.layout?.[k]))
        lines.push(`layout.${k}: ${short(a.layout?.[k])} → ${short(b.layout?.[k])}`);
  // How it sits in its parent's auto layout.
  if (!same(a.child_layout, b.child_layout))
    for (const k of new Set([
      ...Object.keys(a.child_layout ?? {}),
      ...Object.keys(b.child_layout ?? {}),
    ]))
      if (!same(a.child_layout?.[k], b.child_layout?.[k]))
        lines.push(`in parent ${k}: ${short(a.child_layout?.[k])} → ${short(b.child_layout?.[k])}`);
  // Everything else, generically.
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)]))
    if (
      !IGNORE.has(k) &&
      !['fills', 'strokes', 'characters', 'style', 'layout', 'child_layout'].includes(k) &&
      !same(a[k], b[k])
    )
      lines.push(`${k}: ${short(a[k])} → ${short(b[k])}`);
  // Size and place, only where nothing computes them.
  const parent = nodes[b.parent];
  const placed = !parent?.layout || parent.layout.mode === 'none' || b.child_layout?.absolute;
  const fixedW =
    (b.child_layout?.sizing_h ?? 'fixed') === 'fixed' &&
    b.style?.auto_resize !== 'width_and_height';
  const fixedH = (b.child_layout?.sizing_v ?? 'fixed') === 'fixed';
  if (fixedW && Math.abs(a.width - b.width) > 0.5)
    lines.push(`width: ${r2(a.width)} → ${r2(b.width)}`);
  if (fixedH && Math.abs(a.height - b.height) > 0.5)
    lines.push(`height: ${r2(a.height)} → ${r2(b.height)}`);
  const [, , , , ax = 0, ay = 0] = a.transform ?? [];
  const [, , , , bx = 0, by = 0] = b.transform ?? [];
  if (placed && (Math.abs(ax - bx) > 0.5 || Math.abs(ay - by) > 0.5))
    lines.push(`position: ${r2(ax)},${r2(ay)} → ${r2(bx)},${r2(by)}`);
  return lines;
}

/** One line on what a layer is, for added layers. */
function describe(n) {
  // An instance holds only its overrides: name its main component and its rotation instead.
  if (n.kind?.type === 'instance') {
    const main = nodes[n.kind.component];
    const [a = 1, b = 0] = n.transform ?? [];
    const deg = Math.round((Math.atan2(b, a) * 180) / Math.PI);
    return `instance of "${main?.name ?? n.kind.component}"${deg ? `, rotated ${-deg}°` : ''}${main ? `, ${r2(main.width)}×${r2(main.height)}` : ''}`;
  }
  const bits = [n.type];
  if (n.characters) bits.push(JSON.stringify(n.characters.slice(0, 80)));
  if (n.fills?.length) bits.push(`fill ${withToken(paints(n.fills), n.bound?.fill)}`);
  if (n.style?.font_size)
    bits.push(`${r2(n.style.font_size)}px ${n.style.font_style ?? ''}`.trim());
  if (n.layout?.mode && n.layout.mode !== 'none')
    bits.push(`${n.layout.mode} gap ${r2(n.layout.gap)}`);
  bits.push(`${r2(n.width)}×${r2(n.height)}`);
  return bits.join(', ');
}

const before = index(baseline);
const after = index(proposal);
const out = [];
const untokened = [];
out.push(
  `# Design changes: ${pageName}`,
  '',
  `Baseline: \`${baseline.name}\` · Proposal: \`${proposal.name}\``,
  '',
);
let count = 0;
const changed = [];
for (const [key, { n: b, trail, parentKey }] of after) {
  const a = before.get(key)?.n;
  if (!key) continue;
  const where = trail.join(' › ');
  if (!a) {
    // Only the top of an added subtree. (Layer names hold slashes, so the parent's key is kept
    // rather than cut from the path.)
    if (!before.has(parentKey)) continue;
    out.push(`## Added: ${where}`, `- ${describe(b)}`);
    const kids = [...after.keys()].filter((k) => k.startsWith(key + '/')).length;
    if (kids) out.push(`- with ${kids} layer(s) inside`);
    out.push('');
    count++;
    continue;
  }
  const lines = compare(a, b);
  if (lines.length) {
    // The same change on same-named siblings (every place plate) is one entry.
    const text = lines.map((l) => `- ${l}`).join('\n');
    const prev = changed.find((c) => c.where === where && c.text === text);
    if (prev) prev.times++;
    else {
      changed.push({ where, text, times: 1 });
      for (const l of lines)
        if (
          (l.includes('(no token)') && !l.match(/→ none \(no token\)$/)) ||
          / token: .* → none$/.test(l)
        )
          untokened.push(`${trail.at(-1)}: ${l}`);
    }
  }
}
for (const c of changed) {
  out.push(`## Changed: ${c.where}${c.times > 1 ? ` (×${c.times})` : ''}`, c.text, '');
  count++;
}
for (const [key, { trail, parentKey }] of before) {
  if (!key || after.has(key)) continue;
  if (!after.has(parentKey)) continue;
  out.push(`## Removed: ${trail.join(' › ')}`, '');
  count++;
}
if (!count) out.push('No changes.');
if (untokened.length)
  out.push(
    '## Values without a token',
    'Each needs an existing token, a new one, or a reason to stay a fixed value (ADR 0010: sizes come from the Utopia scales):',
    ...untokened.map((u) => `- ${u}`),
    '',
  );
console.log(out.join('\n'));
