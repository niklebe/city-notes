// @feature Map And List Browsing (browse-map-and-list)
import { describe, expect, it } from 'vitest';
import {
  MAX_PHOTOS,
  selectPinnedPhotos,
  type Candidate,
  type Placement,
  type Rect,
} from './pinned-photos';

const DESKTOP = { width: 1000, height: 640 };
const CARD = { width: 96, height: 116 };

const note = (id: string, x: number, y: number, rank = 0): Candidate => ({ id, rank, x, y });

const overlap = (a: Rect, b: Rect) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const anyOverlap = (ps: Placement[]) =>
  ps.some((p, i) => ps.slice(i + 1).some((q) => overlap(p.box, q.box)));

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
});
