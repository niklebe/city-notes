// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
import { describe, expect, it } from 'vitest';
import { geocodeJobId, stageJobId } from './queues';

const id = '0b6f2a3e-4c1d-4e8f-9a7b-2c3d4e5f6a7b';

describe('geocodeJobId', () => {
  it('names the City Note and the point, to five decimals', () => {
    expect(geocodeJobId(id, 23.7347012, 37.98790999)).toBe(`${id}_geocode_23.73470_37.98791`);
    expect(geocodeJobId(id, 23.7347, 37.9879)).not.toContain(':');
  });
});

describe('stageJobId', () => {
  it('is deterministic and never contains a colon (BullMQ forbids it)', () => {
    expect(stageJobId(id, 'judge')).toBe(stageJobId(id, 'judge'));
    for (const s of ['ingest', 'triage', 'judge', 'settle'] as const) {
      expect(stageJobId(id, s)).not.toContain(':');
      expect(stageJobId(id, s)).toMatch(new RegExp(`^${id}_${s}_`));
    }
  });

  it('gives an Owner retry its own id', () => {
    expect(stageJobId(id, 'judge', 'r2')).not.toBe(stageJobId(id, 'judge'));
  });
});
