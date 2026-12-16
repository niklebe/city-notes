// @feature City Note Reports (city-note-reports)
import { describe, expect, it } from 'vitest';
import { REPORT_DAILY_HIDE_CAP, shouldHide } from './reports';

describe('shouldHide', () => {
  // One rule, stated as a table: a Report hides unless the Owner restored the City Note or the
  // day's site-wide cap is reached, so abuse cannot empty the Wall.
  it('hides unless the City Note was restored or the daily cap is reached', () => {
    const table = [
      { restored: false, hiddenByReportsToday: 0, hide: true },
      { restored: false, hiddenByReportsToday: REPORT_DAILY_HIDE_CAP - 1, hide: true },
      { restored: false, hiddenByReportsToday: REPORT_DAILY_HIDE_CAP, hide: false },
      { restored: true, hiddenByReportsToday: 0, hide: false },
    ];
    for (const { hide, ...state } of table)
      expect(shouldHide(state), JSON.stringify(state)).toBe(hide);
  });
});
