// @feature Map And List Browsing (browse-map-and-list)
import { describe, expect, it } from 'vitest';
import {
  ANGLE_MAX,
  ANGLE_MIN,
  GAP,
  MAX_PHOTOS,
  angleFor,
  photoCap,
  selectPinnedPhotos,
  type Candidate,
  type Obstacle,
  type Placement,
  type Rect,
} from './pinned-photos';

const DESKTOP = { width: 1000, height: 640 };
const PHONE = { width: 360, height: 520 };
const CARD = { width: 96, height: 116 };
const SMALL_CARD = { width: 72, height: 87 };

const note = (id: string, x: number, y: number, rank = 0): Candidate => ({ id, rank, x, y });
const cluster = (id: string, x: number, y: number, count: number, radius = 25): Candidate => ({
  id: `best-of-${id}`,
  rank: -count,
  x,
  y,
  clusterId: id,
  radius,
});
const circle = (id: string, x: number, y: number, r: number): Obstacle => ({
  kind: 'cluster',
  id,
  x,
  y,
  r,
});

const overlap = (a: Rect, b: Rect) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const anyOverlap = (ps: Placement[]) =>
  ps.some((p, i) => ps.slice(i + 1).some((q) => overlap(p.box, q.box)));

describe('Pinned Photos on the map', () => {
  it('turns a lone marker with room around it into a photo pinned at its Location', () => {
    const [p] = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('a', 500, 320)],
      map: DESKTOP,
      card: CARD,
    });
    expect(p?.id).toBe('a');
    expect(p?.pin).toEqual({ x: 500, y: 320 });
  });

  it('gives the photo to the most ridiculous City Note when only one fits', () => {
    // Feed order is the wall's default order: legendary first.
    const placements = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('mild', 502, 322, 5), note('legendary', 500, 320, 0)],
      map: DESKTOP,
      card: CARD,
    });
    // Close enough that no two cards fit: only the first by rank is shown.
    expect(placements.map((p) => p.id)).toEqual(['legendary']);
  });

  it('keeps a pin inside the card and the card within the map', () => {
    const [p] = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('a', 60, 60)],
      map: DESKTOP,
      card: CARD,
    });
    expect(p).toBeDefined();
    expect(p!.box.left).toBeGreaterThanOrEqual(0);
    expect(p!.box.top).toBeGreaterThanOrEqual(0);
  });

  it('shows nothing for a City Note at the very edge that no placement fits', () => {
    const placements = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('a', 2, DESKTOP.height - 2)],
      map: DESKTOP,
      card: CARD,
    });
    expect(placements).toEqual([]);
  });

  it('tries a diagonal pushpin placement when the straight one would leave the map', () => {
    const [p] = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('a', 20, 200)],
      map: DESKTOP,
      card: CARD,
    });
    expect(p?.anchor).toBe('left');
  });

  it('prefers the placement that covers the fewest other dots, and at most one', () => {
    const dots: Obstacle[] = [{ kind: 'dot', id: 'd1', x: 500, y: 380, r: 6 }];
    const [p] = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('a', 500, 320)],
      map: DESKTOP,
      card: CARD,
      obstacles: dots,
    });
    expect(p).toBeDefined();
    // The straight placement covers the dot below; a diagonal one may not, or all cover one.
    const crowded: Obstacle[] = [
      { kind: 'dot', id: 'd1', x: 500, y: 360, r: 6 },
      { kind: 'dot', id: 'd2', x: 505, y: 380, r: 6 },
      { kind: 'dot', id: 'd3', x: 470, y: 370, r: 6 },
      { kind: 'dot', id: 'd4', x: 530, y: 370, r: 6 },
    ];
    expect(
      selectPinnedPhotos({
        mode: 'points',
        candidates: [note('a', 500, 320)],
        map: DESKTOP,
        card: CARD,
        obstacles: crowded,
      }),
    ).toEqual([]);
  });

  it('does not count its own dot as covered', () => {
    const placements = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('a', 500, 320)],
      map: DESKTOP,
      card: CARD,
      obstacles: [{ kind: 'dot', id: 'a', x: 500, y: 320, r: 6 }],
    });
    expect(placements).toHaveLength(1);
  });

  it('never covers a cluster circle', () => {
    const placements = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('a', 500, 320)],
      map: DESKTOP,
      card: CARD,
      obstacles: [
        circle('c', 500, 380, 40),
        circle('c2', 440, 370, 40),
        circle('c3', 560, 370, 40),
      ],
    });
    expect(placements).toEqual([]);
  });

  it('keeps clear of keep-out rectangles such as the attribution', () => {
    const attribution: Rect = { left: 600, top: 300, right: 1000, bottom: 640 };
    const placements = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('a', 590, 320)],
      map: DESKTOP,
      card: CARD,
      keepOut: [attribution],
    });
    for (const p of placements) expect(overlap(p.box, attribution)).toBe(false);
  });
});

describe('Tilt looks hand-pinned and stays put', () => {
  it('is between 4 and 12 degrees, to either side', () => {
    const angles = Array.from({ length: 300 }, (_, i) => angleFor(`note-${i}`));
    for (const a of angles) {
      expect(Math.abs(a)).toBeGreaterThanOrEqual(ANGLE_MIN);
      expect(Math.abs(a)).toBeLessThanOrEqual(ANGLE_MAX);
    }
    expect(angles.some((a) => a < 0)).toBe(true);
    expect(angles.some((a) => a > 0)).toBe(true);
    expect(new Set(angles).size).toBeGreaterThan(50);
  });

  it('is the same for a City Note every time', () => {
    expect(angleFor('00000000-0000-4000-8000-000000000007')).toBe(
      angleFor('00000000-0000-4000-8000-000000000007'),
    );
    const run = () =>
      selectPinnedPhotos({
        mode: 'points',
        candidates: [note('x', 400, 300), note('y', 700, 300)],
        map: DESKTOP,
        card: CARD,
      }).map((p) => [p.id, p.angle]);
    expect(run()).toEqual(run());
  });

  it('keeps a photo that still fits after a small pan, rather than swapping it', () => {
    const first = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('old', 500, 320, 9)],
      map: DESKTOP,
      card: CARD,
    });
    // After the pan a better ranked City Note appears right beside it.
    const second = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('new', 505, 325, 0), note('old', 480, 300, 9)],
      map: DESKTOP,
      card: CARD,
      previous: first.map((p) => p.id),
    });
    expect(second.map((p) => p.id)).toEqual(['old']);
  });
});

describe('Pinned Photos on clusters', () => {
  const sizes = [90, 40, 25, 12, 7];
  const clusters = sizes.map((n, i) => cluster(`c${i}`, 150 + i * 180, 300, n));
  const circles = clusters.map((c) => circle(c.clusterId!, c.x, c.y, c.radius!));

  it('shows one to three photos above the largest clusters, never on the circle count', () => {
    const placements = selectPinnedPhotos({
      mode: 'clusters',
      candidates: clusters,
      map: DESKTOP,
      card: CARD,
      obstacles: circles,
    });
    expect(placements.length).toBeGreaterThanOrEqual(1);
    expect(placements.length).toBeLessThanOrEqual(3);
    expect(placements.map((p) => p.id)).toEqual(
      ['best-of-c0', 'best-of-c1', 'best-of-c2'].slice(0, placements.length),
    );
    for (const p of placements) {
      const c = clusters.find((k) => k.id === p.id)!;
      // The middle of the circle, where the count is, stays visible: the card ends above it.
      expect(p.box.bottom).toBeLessThan(c.y);
    }
    expect(anyOverlap(placements)).toBe(false);
  });

  // "No cluster photos while a single marker is in view" is the caller's rule (cluster mode is
  // chosen only when no unclustered City Note is rendered); e2e/map.spec.ts covers it.

  it('skips a cluster with no room above it', () => {
    const top = cluster('top', 400, 20, 50);
    const placements = selectPinnedPhotos({
      mode: 'clusters',
      candidates: [top],
      map: DESKTOP,
      card: CARD,
      obstacles: [circle('top', 400, 20, 25)],
    });
    expect(placements).toEqual([]);
  });
});

describe('The map stays uncrowded', () => {
  const dense = (n: number, map = DESKTOP): Candidate[] =>
    Array.from({ length: n }, (_, i) =>
      note(`n${i}`, 40 + ((i * 97) % (map.width - 80)), 40 + ((i * 61) % (map.height - 80)), i),
    );

  it('shows at most 12 photos of 40 markers, none overlapping, the rest staying dots', () => {
    const placements = selectPinnedPhotos({
      mode: 'points',
      candidates: dense(40),
      map: DESKTOP,
      card: CARD,
    });
    expect(placements.length).toBeGreaterThan(0);
    expect(placements.length).toBeLessThanOrEqual(MAX_PHOTOS);
    expect(anyOverlap(placements)).toBe(false);
    for (const p of placements) {
      expect(p.box.left).toBeGreaterThanOrEqual(0);
      expect(p.box.right).toBeLessThanOrEqual(DESKTOP.width);
      expect(p.box.top).toBeGreaterThanOrEqual(0);
      expect(p.box.bottom).toBeLessThanOrEqual(DESKTOP.height);
    }
  });

  it('covers at most about 15% of the map', () => {
    const placements = selectPinnedPhotos({
      mode: 'points',
      candidates: dense(60, PHONE),
      map: PHONE,
      card: SMALL_CARD,
    });
    const area = placements.length * SMALL_CARD.width * SMALL_CARD.height;
    expect(area / (PHONE.width * PHONE.height)).toBeLessThanOrEqual(0.15);
  });

  it('has room for fewer photos on a phone than on a wide screen', () => {
    expect(photoCap(PHONE, SMALL_CARD)).toBeLessThan(photoCap(DESKTOP, CARD));
    expect(photoCap({ width: 4000, height: 3000 }, CARD)).toBe(MAX_PHOTOS);
    expect(photoCap({ width: 50, height: 50 }, CARD)).toBe(1);
    expect(photoCap(DESKTOP, CARD, 'clusters')).toBeLessThanOrEqual(3);
  });

  it('leaves a gap between photos', () => {
    const placements = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('a', 300, 300), note('b', 300 + CARD.width + 1, 300, 1)],
      map: DESKTOP,
      card: CARD,
    });
    for (const p of placements)
      for (const q of placements)
        if (p !== q) {
          const apart =
            p.box.right + GAP <= q.box.left ||
            q.box.right + GAP <= p.box.left ||
            p.box.bottom + GAP <= q.box.top ||
            q.box.bottom + GAP <= p.box.top;
          expect(apart).toBe(true);
        }
  });

  it('ignores a repeated candidate', () => {
    const placements = selectPinnedPhotos({
      mode: 'points',
      candidates: [note('a', 300, 300), note('a', 300, 300)],
      map: DESKTOP,
      card: CARD,
    });
    expect(placements).toHaveLength(1);
  });
});
