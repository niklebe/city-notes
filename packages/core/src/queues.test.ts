// @feature City Note Analysis (city-note-analysis)
import { describe, expect, it } from 'vitest';
import { stageJobId } from './queues';

const id = '0b6f2a3e-4c1d-4e8f-9a7b-2c3d4e5f6a7b';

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
