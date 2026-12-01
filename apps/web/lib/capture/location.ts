// @feature City Note Capture (city-note-capture)
// Device Location at capture time. A high-accuracy fix is requested when the Owner taps capture;
// if it is denied, times out, is unavailable or is worse than 50 m, the Owner places a pin.
// EXIF GPS is never used.
export const ACCURACY_LIMIT_M = 50;
export const FIX_TIMEOUT_MS = 15_000;

export type DeviceFix = { lat: number; lon: number; accuracyM: number; at: number };

export type LocationOutcome =
  | { kind: 'fix'; fix: DeviceFix }
  | {
      kind: 'needs-pin';
      reason: 'denied' | 'timeout' | 'unavailable' | 'poor-accuracy';
      fix?: DeviceFix;
    };

export function classifyFix(fix: DeviceFix): LocationOutcome {
  return fix.accuracyM > ACCURACY_LIMIT_M
    ? { kind: 'needs-pin', reason: 'poor-accuracy', fix }
    : { kind: 'fix', fix };
}

export function requestDeviceFix(
  geo: Geolocation | undefined = typeof navigator !== 'undefined'
    ? navigator.geolocation
    : undefined,
  timeoutMs = FIX_TIMEOUT_MS,
): Promise<LocationOutcome> {
  if (!geo) return Promise.resolve({ kind: 'needs-pin', reason: 'unavailable' });
  return new Promise((resolve) => {
    geo.getCurrentPosition(
      (pos) =>
        resolve(
          classifyFix({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            accuracyM: pos.coords.accuracy,
            at: pos.timestamp,
          }),
        ),
      (err) =>
        resolve({
          kind: 'needs-pin',
          reason: err.code === 1 ? 'denied' : err.code === 3 ? 'timeout' : 'unavailable',
        }),
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 0 },
    );
  });
}
