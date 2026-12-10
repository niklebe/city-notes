// @vitest-environment jsdom
// @feature City Note Capture (city-note-capture)
import 'fake-indexeddb/auto';
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/en/owner/capture',
  useSearchParams: () => new URLSearchParams(),
  useSelectedLayoutSegment: () => 'capture',
}));
vi.mock('next/dynamic', () => ({
  default: () =>
    function PinMapStub(props: {
      value?: { lat: number; lon: number };
      onChange: (p: { lat: number; lon: number }) => void;
    }) {
      return (
        <button
          type="button"
          data-testid="pin-map"
          onClick={() => props.onChange({ lat: 37.981, lon: 23.731 })}
        >
          {props.value ? `pin at ${props.value.lat},${props.value.lon}` : 'no pin'}
        </button>
      );
    },
}));
vi.mock('@/lib/capture/captured-at', async (orig) => ({
  ...(await orig<typeof import('@/lib/capture/captured-at')>()),
  readCapturedAt: vi.fn(),
}));
vi.mock('@/lib/capture/outbox', async (orig) => {
  const outbox = await orig<typeof import('@/lib/capture/outbox')>();
  return { ...outbox, addToOutbox: vi.fn(outbox.addToOutbox) };
});
vi.mock('@/lib/capture/downscale', async (orig) => ({
  ...(await orig<typeof import('@/lib/capture/downscale')>()),
  downscaleImage: async (b: Blob) => b,
}));

import { readCapturedAt, type CapturedAtPrefill } from '@/lib/capture/captured-at';
import { addToOutbox } from '@/lib/capture/outbox';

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

async function choosePhoto(file = jpeg()) {
  const input = screen.getByTestId('library-input');
  await act(async () => {
    fireEvent.click(input.closest('label')!);
    fireEvent.change(input, { target: { files: [file] } });
  });
}

function prefill(value: CapturedAtPrefill) {
  vi.mocked(readCapturedAt).mockResolvedValue(value);
}

const field = (label: string | RegExp) => screen.getByLabelText<HTMLInputElement>(label);
const type = (label: string | RegExp, value: string) =>
  fireEvent.change(field(label), { target: { value } });
const typePoint = (lat: string, lon: string) => {
  type('Latitude', lat);
  type('Longitude', lon);
};
const saveButton = () => screen.getByRole('button', { name: 'Save City Note' });

async function saved() {
  await act(async () => fireEvent.click(saveButton()));
  await waitFor(() => expect(addToOutbox).toHaveBeenCalledTimes(1));
  return vi.mocked(addToOutbox).mock.calls[0]![0].fields;
}

function renderScreen(locale: 'el' | 'en' = 'en') {
  render(<CaptureScreen locale={locale} mapStyleUrl="https://example.test/style.json" />);
}

beforeEach(() => {
  vi.mocked(addToOutbox).mockClear();
  prefill({ local: '2026-07-14T18:30:05', source: 'photo' });
  URL.createObjectURL = vi.fn(() => 'blob:preview');
  URL.revokeObjectURL = vi.fn();
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('CaptureScreen location branches', () => {
  it('without a device fix shows the pin map and requires a confirmed pin', async () => {
    mockGeolocation({ code: 1 });
    renderScreen();
    await takePhoto();
    expect(await screen.findByTestId('pin-reason')).toHaveTextContent('permission is off');
    expect(screen.getByTestId('pin-map')).toBeInTheDocument();
    const save = screen.getByRole('button', { name: 'Save City Note' });
    expect(save).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm pin' }));
    expect(save).toBeEnabled();
  });

  it('saving puts the capture in the outbox and shows it waiting while offline', async () => {
    mockGeolocation({ coords: { latitude: 37.98, longitude: 23.73, accuracy: 9 } });
    renderScreen();
    await takePhoto();
    await screen.findByTestId('location-fix');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Λακούβα' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save City Note' })));
    await waitFor(() => expect(screen.getByTestId('outbox-count')).toHaveTextContent('1 waiting'));
  });
});

describe('CaptureScreen photo origin', () => {
  it('choosing a photo from the gallery or files never asks for the device location', async () => {
    const getCurrentPosition = vi.fn();
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition },
    });
    renderScreen();
    expect(screen.getByText('Choose from gallery or files')).toBeInTheDocument();
    await choosePhoto();
    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(screen.queryByTestId('location-fix')).toBeNull();
    expect(field('Latitude').value).toBe('');
    expect(saveButton()).toBeDisabled();
  });
});

describe('CaptureScreen manual coordinates', () => {
  it('saves typed coordinates as a manual pin with no accuracy, and shows the pin there', async () => {
    renderScreen();
    await choosePhoto();
    expect(screen.getByTestId('pin-map')).toHaveTextContent('no pin');
    typePoint('37.9838', '23.7275');
    expect(screen.getByTestId('pin-map')).toHaveTextContent('pin at 37.9838,23.7275');
    expect(screen.queryByRole('status')).toBeNull();
    const fields = await saved();
    expect(fields).toMatchObject({ lat: 37.9838, lon: 23.7275, locationSource: 'manual-pin' });
    expect(fields.accuracyM).toBeUndefined();
  });
});
