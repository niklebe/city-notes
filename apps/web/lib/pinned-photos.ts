// @feature Map And List Browsing (browse-map-and-list)
// Which City Notes get a Pinned Photo on the map, and where (design.md D2, D3). Pure: the map
// component gathers screen positions and sizes when it is idle and this decides, so the rules are
// unit-tested without a map. All sizes are screen pixels; the tuning constants live here.

/** Most Pinned Photos at once, however large the map. */
export const MAX_PHOTOS = 12;
/** Most Pinned Photos above clusters when the view has no single markers. */
export const MAX_CLUSTER_PHOTOS = 3;
/** Share of the map area the cards may cover together (by card area, tilt aside). */
export const COVER_SHARE = 0.15;
/** Tilt, in degrees, to either side. */
export const ANGLE_MIN = 4;
export const ANGLE_MAX = 12;
/** Clear space kept between Pinned Photos, in pixels. */
export const GAP = 4;

export type Size = { width: number; height: number };
export type Rect = { left: number; top: number; right: number; bottom: number };
export type Anchor = 'center' | 'left' | 'right';

export type Candidate = {
  /** The City Note shown. */
  id: string;
  /** Lower is better: the index in the feed, i.e. the wall's default order. */
  rank: number;
  /** The City Note's position on screen, or the cluster's centre in cluster mode. */
  x: number;
  y: number;
  /** Cluster mode: the cluster this photo goes above, and the radius of its circle. */
  clusterId?: string;
  radius?: number;
};

export type Obstacle = {
  kind: 'cluster' | 'dot';
  /** A cluster's id, or a City Note's id for a dot. */
  id: string;
  x: number;
  y: number;
  r: number;
};

export type Placement = {
  id: string;
  /** Degrees, positive is clockwise. Stable per City Note. */
  angle: number;
  anchor: Anchor;
  /** Where the pushpin is, in map pixels. */
  pin: { x: number; y: number };
  /** The unrotated card's top-left corner relative to the pin. The card turns about the pin. */
  left: number;
  top: number;
  /** Bounding box of the tilted card, in map pixels. */
  box: Rect;
};

export type SelectInput = {
  mode: 'points' | 'clusters';
  candidates: readonly Candidate[];
  map: Size;
  card: Size;
  keepOut?: readonly Rect[];
  obstacles?: readonly Obstacle[];
  /** Ids shown last time, in order: they keep their place while they still fit. */
  previous?: readonly string[];
};

/** A tilt between ANGLE_MIN and ANGLE_MAX degrees, to a side, that depends only on the id. */
export function angleFor(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  const side = h & 1 ? 1 : -1;
  const magnitude = ANGLE_MIN + (((h >>> 1) % 801) / 800) * (ANGLE_MAX - ANGLE_MIN);
  return (side * Math.round(magnitude * 100)) / 100;
}

/** A wall print's gentler tilt, of 1 to 3 degrees: as steady as a Pinned Photo's. */
export const tiltFor = (id: string) => angleFor(id) / 4;

/** How many Pinned Photos the map has room for. */
export function photoCap(map: Size, card: Size, mode: SelectInput['mode'] = 'points'): number {
  const fit = Math.floor((COVER_SHARE * map.width * map.height) / (card.width * card.height));
  const cap = Math.min(Math.max(fit, 1), MAX_PHOTOS);
  return mode === 'clusters' ? Math.min(cap, MAX_CLUSTER_PHOTOS) : cap;
}

/** The pushpin's distance from the card's top edge. */
export const pinInset = (card: Size) => Math.max(4, Math.round(card.width * 0.12));

/** Where the pushpin is on the unrotated card. */
export function pinOnCard(anchor: Anchor, card: Size): { x: number; y: number } {
  const inset = pinInset(card);
  const x =
    anchor === 'center'
      ? card.width / 2
      : anchor === 'left'
        ? inset * 1.5
        : card.width - inset * 1.5;
  return { x, y: inset };
}

const ANCHORS: readonly Anchor[] = ['center', 'left', 'right'];

function tiltedBox(pin: { x: number; y: number }, anchor: Anchor, card: Size, angle: number) {
  const on = pinOnCard(anchor, card);
  const a = (angle * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const corners = [
    [-on.x, -on.y],
    [card.width - on.x, -on.y],
    [-on.x, card.height - on.y],
    [card.width - on.x, card.height - on.y],
  ] as const;
  const xs = corners.map(([x, y]) => pin.x + x * cos - y * sin);
  const ys = corners.map(([x, y]) => pin.y + x * sin + y * cos);
  return {
    left: -on.x,
    top: -on.y,
    box: {
      left: Math.min(...xs),
      top: Math.min(...ys),
      right: Math.max(...xs),
      bottom: Math.max(...ys),
    },
  };
}

const overlaps = (a: Rect, b: Rect, gap = 0) =>
  a.left < b.right + gap &&
  a.right + gap > b.left &&
  a.top < b.bottom + gap &&
  a.bottom + gap > b.top;

const hitsCircle = (r: Rect, c: { x: number; y: number; r: number }) => {
  const dx = c.x - Math.min(Math.max(c.x, r.left), r.right);
  const dy = c.y - Math.min(Math.max(c.y, r.top), r.bottom);
  return dx * dx + dy * dy < c.r * c.r;
};

/** In cluster mode the card sits above its circle; only the circle's middle must stay clear. */
const CLUSTER_CORE = 0.5;

/** Pushpin position for a candidate, in map pixels, before the anchor is chosen. */
function pinFor(c: Candidate, card: Size): { x: number; y: number } {
  if (c.radius === undefined) return { x: c.x, y: c.y };
  // The card's bottom edge ends a little above the circle's middle, leaving room for the tilt.
  const bottom = c.y - c.radius * CLUSTER_CORE - card.width * 0.08;
  return { x: c.x, y: bottom - card.height + pinInset(card) };
}

/**
 * The Pinned Photos to show, most important first. Never overlaps another photo or a cluster's
 * middle, never leaves the map; may cover dots, choosing the anchor that covers fewest.
 */
export function selectPinnedPhotos(input: SelectInput): Placement[] {
  const { mode, map, card, keepOut = [], obstacles = [], previous = [] } = input;
  const cap = photoCap(map, card, mode);
  const shown = new Map(previous.map((id, i) => [id, i]));
  const seen = new Set<string>();
  const ordered = input.candidates
    .filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)))
    .sort((a, b) => {
      const pa = shown.get(a.id);
      const pb = shown.get(b.id);
      if (pa !== undefined || pb !== undefined) {
        if (pa === undefined) return 1;
        if (pb === undefined) return -1;
        return pa - pb;
      }
      return a.rank - b.rank || (a.id < b.id ? -1 : 1);
    });
  const bounds: Rect = { left: 0, top: 0, right: map.width, bottom: map.height };
  const placed: Placement[] = [];

  for (const c of ordered) {
    if (placed.length >= cap) break;
    const angle = angleFor(c.id);
    const pin = pinFor(c, card);
    let best: { p: Placement; covered: number } | undefined;
    for (const anchor of ANCHORS) {
      const t = tiltedBox(pin, anchor, card, angle);
      const { box } = t;
      if (box.left < bounds.left || box.top < bounds.top) continue;
      if (box.right > bounds.right || box.bottom > bounds.bottom) continue;
      if (keepOut.some((k) => overlaps(box, k))) continue;
      if (placed.some((p) => overlaps(box, p.box, GAP))) continue;
      if (c.radius !== undefined && hitsCircle(box, { x: c.x, y: c.y, r: c.radius * CLUSTER_CORE }))
        continue;
      let blocked = false;
      let covered = 0;
      for (const o of obstacles) {
        if (o.kind === 'cluster') {
          if (o.id !== c.clusterId && hitsCircle(box, o)) blocked = true;
        } else if (o.id !== c.id && hitsCircle(box, o)) covered++;
      }
      // Dots stay drawn under the photos, so covering them is allowed; fewer is better.
      if (blocked) continue;
      if (!best || covered < best.covered) {
        best = { p: { id: c.id, angle, anchor, pin, left: t.left, top: t.top, box }, covered };
      }
    }
    if (best) placed.push(best.p);
  }
  return placed;
}
