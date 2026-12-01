// @feature City Note Capture (city-note-capture)
import { describe, expect, it } from 'vitest';
import { requestDeviceFix } from './location';

function geo(result: {
  coords?: { latitude: number; longitude: number; accuracy: number };
  errorCode?: number;
}) {
  const calls: PositionOptions[] = [];
  const g = {
    getCurrentPosition(ok: PositionCallback, err: PositionErrorCallback, opts: PositionOptions) {
      calls.push(opts);
      if (result.coords)
        ok({ coords: result.coords, timestamp: 1_700_000_000_000 } as GeolocationPosition);
      else err({ code: result.errorCode } as GeolocationPositionError);
    },
  } as unknown as Geolocation;
  return { g, calls };
}

describe('requestDeviceFix', () => {
  it('returns a device fix and asks for high accuracy', async () => {
    const { g, calls } = geo({ coords: { latitude: 37.98, longitude: 23.73, accuracy: 8 } });
    expect(await requestDeviceFix(g)).toEqual({
      kind: 'fix',
      fix: { lat: 37.98, lon: 23.73, accuracyM: 8, at: 1_700_000_000_000 },
    });
    expect(calls[0]).toMatchObject({ enableHighAccuracy: true, maximumAge: 0 });
  });

  it('asks for a pin when the fix is worse than 50 m, keeping the fix as a starting point', async () => {
    const { g } = geo({ coords: { latitude: 37.98, longitude: 23.73, accuracy: 120 } });
    expect(await requestDeviceFix(g)).toMatchObject({
      kind: 'needs-pin',
      reason: 'poor-accuracy',
      fix: { accuracyM: 120 },
    });
  });

  it.each([
    [1, 'denied'],
    [3, 'timeout'],
    [2, 'unavailable'],
  ])('error code %i means %s, so the Owner places a pin', async (code, reason) => {
    const { g } = geo({ errorCode: code });
    expect(await requestDeviceFix(g)).toEqual({ kind: 'needs-pin', reason });
  });

  it('asks for a pin when geolocation does not exist', async () => {
    expect(await requestDeviceFix(undefined)).toEqual({ kind: 'needs-pin', reason: 'unavailable' });
  });
});
