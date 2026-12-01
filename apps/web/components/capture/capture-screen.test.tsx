// @vitest-environment jsdom
// @feature City Note Capture (city-note-capture)
import 'fake-indexeddb/auto';
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/dynamic', () => ({
  default: () =>
    function PinMapStub(props: {
      value: { lat: number; lon: number };
      onChange: (p: { lat: number; lon: number }) => void;
    }) {
      return (
        <button data-testid="pin-map" onClick={() => props.onChange({ lat: 37.981, lon: 23.731 })}>
          pin at {props.value.lat},{props.value.lon}
        </button>
      );
    },
}));
vi.mock('@/lib/capture/downscale', async (orig) => ({
  ...(await orig<typeof import('@/lib/capture/downscale')>()),
  downscaleImage: async (b: Blob) => b,
}));

import { CaptureScreen } from './capture-screen';

type GeoResult = {
  coords?: { latitude: number; longitude: number; accuracy: number };
  code?: number;
};

function mockGeolocation(result: GeoResult) {
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: {
      getCurrentPosition: (ok: PositionCallback, err: PositionErrorCallback) => {
        if (result.coords)
          ok({ coords: result.coords, timestamp: Date.now() } as GeolocationPosition);
        else err({ code: result.code } as GeolocationPositionError);
      },
    },
  });
}

function jpeg() {
  return new File([new Uint8Array([0xff, 0xd8, 0xff])], 'photo.jpg', {
    type: 'image/jpeg',
    lastModified: Date.now(),
  });
}

async function takePhoto(file = jpeg()) {
  const input = screen.getByTestId('camera-input');
  await act(async () => {
    fireEvent.click(input.closest('label')!);
    fireEvent.change(input, { target: { files: [file] } });
  });
}

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview');
  URL.revokeObjectURL = vi.fn();
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('CaptureScreen location branches', () => {
  it('uses an accurate device fix directly', async () => {
    mockGeolocation({ coords: { latitude: 37.98, longitude: 23.73, accuracy: 9 } });
    render(<CaptureScreen mapStyleUrl="https://example.test/style.json" />);
    await takePhoto();
    expect(await screen.findByTestId('location-fix')).toHaveTextContent('±9 m');
    expect(screen.queryByTestId('pin-map')).toBeNull();
    expect(screen.getByRole('button', { name: 'Save City Note' })).toBeEnabled();
  });

  it.each([
    [1, 'permission is off'],
    [3, 'No location fix in time'],
  ])('error %i shows the pin map and requires a confirmed pin', async (code, text) => {
    mockGeolocation({ code });
    render(<CaptureScreen mapStyleUrl="https://example.test/style.json" />);
    await takePhoto();
    expect(await screen.findByTestId('pin-reason')).toHaveTextContent(text);
    expect(screen.getByTestId('pin-map')).toBeInTheDocument();
    const save = screen.getByRole('button', { name: 'Save City Note' });
    expect(save).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm pin' }));
    expect(save).toBeEnabled();
  });

  it('a 120 m fix prompts the Owner to confirm or drag the pin, starting at the fix', async () => {
    mockGeolocation({ coords: { latitude: 37.99, longitude: 23.74, accuracy: 120 } });
    render(<CaptureScreen mapStyleUrl="https://example.test/style.json" />);
    await takePhoto();
    expect(await screen.findByTestId('pin-reason')).toHaveTextContent('rough');
    expect(screen.getByTestId('pin-map')).toHaveTextContent('pin at 37.99,23.74');
    // dragging resets confirmation
    fireEvent.click(screen.getByRole('button', { name: 'Confirm pin' }));
    fireEvent.click(screen.getByTestId('pin-map'));
    expect(screen.getByRole('button', { name: 'Confirm pin' })).toBeInTheDocument();
  });

  it('rejects a non-image file and queues nothing', async () => {
    mockGeolocation({ coords: { latitude: 37.98, longitude: 23.73, accuracy: 9 } });
    render(<CaptureScreen mapStyleUrl="https://example.test/style.json" />);
    await takePhoto(new File(['%PDF'], 'doc.pdf', { type: 'application/pdf' }));
    expect(screen.getByRole('alert')).toHaveTextContent('not a JPEG, PNG, HEIC or WebP');
    expect(screen.getByRole('button', { name: 'Save City Note' })).toBeDisabled();
  });

  it('saving puts the capture in the outbox and shows it waiting while offline', async () => {
    mockGeolocation({ coords: { latitude: 37.98, longitude: 23.73, accuracy: 9 } });
    render(<CaptureScreen mapStyleUrl="https://example.test/style.json" />);
    await takePhoto();
    await screen.findByTestId('location-fix');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Λακούβα' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save City Note' })));
    await waitFor(() => expect(screen.getByTestId('outbox-count')).toHaveTextContent('1 waiting'));
  });
});
