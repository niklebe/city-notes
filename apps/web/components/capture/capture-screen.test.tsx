// @vitest-environment jsdom
// @feature City Note Capture (city-note-capture)
// @feature City Note Places (city-note-places)
// @feature Owner Interface Language (owner-interface-language)
// @feature Site Navigation (site-navigation)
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
import { addToOutbox, openOutbox, type OutboxEntry } from '@/lib/capture/outbox';
import { OwnerRow } from '@/components/nav/owner-row';
import { SiteHeader } from '@/components/nav/site-header';
import { UnsavedCaptureProvider } from '@/components/nav/unsaved-capture';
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
  it('uses an accurate device fix directly', async () => {
    mockGeolocation({ coords: { latitude: 37.98, longitude: 23.73, accuracy: 9 } });
    renderScreen();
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
    renderScreen();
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
    renderScreen();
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
    renderScreen();
    await takePhoto(new File(['%PDF'], 'doc.pdf', { type: 'application/pdf' }));
    expect(screen.getByRole('alert')).toHaveTextContent('not a JPEG, PNG, HEIC or WebP');
    expect(screen.getByRole('button', { name: 'Save City Note' })).toBeDisabled();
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

  it('a device fix that arrives late is not applied to a chosen photo', async () => {
    let arrive: PositionCallback = () => {};
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition: (ok: PositionCallback) => void (arrive = ok) },
    });
    renderScreen();
    await takePhoto();
    await choosePhoto();
    typePoint('37.9838', '23.7275');
    await act(async () =>
      arrive({
        coords: { latitude: 37.99, longitude: 23.74, accuracy: 5 },
        timestamp: Date.now(),
      } as GeolocationPosition),
    );
    expect(screen.queryByTestId('location-fix')).toBeNull();
    expect(await saved()).toMatchObject({
      lat: 37.9838,
      lon: 23.7275,
      locationSource: 'manual-pin',
    });
  });

  it('a camera photo after a chosen one is located afresh', async () => {
    mockGeolocation({ coords: { latitude: 37.98, longitude: 23.73, accuracy: 9 } });
    renderScreen();
    await takePhoto();
    await choosePhoto();
    mockGeolocation({ coords: { latitude: 37.99, longitude: 23.74, accuracy: 7 } });
    await takePhoto();
    expect(await screen.findByTestId('location-fix')).toHaveTextContent('±7 m');
    expect(screen.queryByLabelText('Latitude')).toBeNull();
    expect(screen.queryByLabelText(/Captured at \(/)).toBeNull();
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

  it.each(['Latitude', 'Longitude'])('a pair pasted into %s fills both fields', async (label) => {
    renderScreen();
    await choosePhoto();
    fireEvent.paste(field(label), { clipboardData: { getData: () => '37.9838, 23.7275' } });
    expect(field('Latitude').value).toBe('37.9838');
    expect(field('Longitude').value).toBe('23.7275');
    expect(saveButton()).toBeEnabled();
  });

  it('placing the pin fills the fields', async () => {
    renderScreen();
    await choosePhoto();
    fireEvent.click(screen.getByTestId('pin-map'));
    expect(field('Latitude').value).toBe('37.981');
    expect(field('Longitude').value).toBe('23.731');
    expect(saveButton()).toBeEnabled();
  });

  it.each([
    ['', '23.7275', null],
    ['37.9838', '', null],
    ['abc', '23.7275', 'Latitude must be a number from -90 to 90.'],
    ['91', '23.7275', 'Latitude must be a number from -90 to 90.'],
    ['37.9838', '181', 'Longitude must be a number from -180 to 180.'],
  ])('latitude %j, longitude %j cannot be saved', async (lat, lon, message) => {
    renderScreen();
    await choosePhoto();
    typePoint(lat, lon);
    expect(saveButton()).toBeDisabled();
    if (message) expect(screen.getByRole('alert')).toHaveTextContent(message);
    else expect(screen.queryByRole('alert')).toBeNull();
  });

  it('warns about swapped values outside Attica but still allows saving', async () => {
    renderScreen();
    await choosePhoto();
    typePoint('23.7275', '37.9838');
    expect(screen.getByRole('status')).toHaveTextContent(/outside Attica.*swapped/);
    expect(await saved()).toMatchObject({ lat: 23.7275, lon: 37.9838 });
  });

  it('shows no warning for a point in Lavrio', async () => {
    renderScreen();
    await choosePhoto();
    typePoint('37.7141', '24.0564');
    expect(screen.queryByText(/outside Attica/)).toBeNull();
    expect(saveButton()).toBeEnabled();
  });
});

describe('CaptureScreen Captured at', () => {
  const capturedAt = () => field(/Captured at \(/);

  async function chooseLocated() {
    renderScreen();
    await choosePhoto();
    typePoint('37.9838', '23.7275');
  }

  it('is prefilled from the photo and saved as that Athens time', async () => {
    await chooseLocated();
    expect(capturedAt().value).toContain('2026-07-14T18:30:05');
    expect(screen.getByText(/recorded in the photo/)).toBeInTheDocument();
    expect((await saved()).capturedAt).toBe('2026-07-14T15:30:05.000Z');
  });

  it('says to check a date taken from the file', async () => {
    prefill({ local: '2026-03-10T10:15:30', source: 'file' });
    await chooseLocated();
    expect(capturedAt().value).toContain('2026-03-10T10:15:30');
    expect(screen.getByText(/file’s date\. Please check it/)).toBeInTheDocument();
  });

  it('saves the time the Owner enters', async () => {
    await chooseLocated();
    type(/Captured at \(/, '2026-01-05T09:00');
    expect((await saved()).capturedAt).toBe('2026-01-05T07:00:00.000Z');
  });

  it.each([
    ['', 'Enter when the photo was taken.'],
    ['2999-01-01T00:00', 'cannot be in the future'],
  ])('blocks the value %j and says why', async (value, reason) => {
    await chooseLocated();
    type(/Captured at \(/, value);
    expect(screen.getByRole('alert')).toHaveTextContent(reason);
    expect(saveButton()).toBeDisabled();
  });

  it('clears coordinates and date when another photo is chosen', async () => {
    await chooseLocated();
    type(/Captured at \(/, '2026-01-05T09:00');
    prefill({ local: '2026-02-02T12:00:30', source: 'file' });
    await choosePhoto();
    expect(field('Latitude').value).toBe('');
    expect(field('Longitude').value).toBe('');
    expect(capturedAt().value).toContain('2026-02-02T12:00:30');
  });

  it('ignores a slow read of a photo that has been replaced', async () => {
    let finishFirst: (v: CapturedAtPrefill) => void = () => {};
    vi.mocked(readCapturedAt).mockReturnValueOnce(new Promise((r) => (finishFirst = r)));
    renderScreen();
    await choosePhoto();
    await choosePhoto();
    await act(async () => finishFirst({ local: '2020-01-01T00:00:01', source: 'photo' }));
    expect(capturedAt().value).toContain('2026-07-14T18:30:05');
  });

  it('names the file when the browser cannot show a preview', async () => {
    renderScreen();
    await choosePhoto(new File(['x'], 'IMG_0042.heic', { type: 'image/heic' }));
    fireEvent.error(screen.getByAltText('Captured photo preview'));
    expect(screen.getByText(/IMG_0042\.heic/)).toBeInTheDocument();
  });

  it('camera photos have no Captured at field and keep the file time', async () => {
    mockGeolocation({ coords: { latitude: 37.98, longitude: 23.73, accuracy: 9 } });
    renderScreen();
    const file = jpeg();
    await takePhoto(file);
    expect(screen.queryByLabelText(/Captured at \(/)).toBeNull();
    expect((await saved()).capturedAt).toBe(new Date(file.lastModified).toISOString());
  });
});

describe('CaptureScreen unsaved photo', () => {
  const wallLink = () => screen.queryByRole('link', { name: 'Wall' });
  const languageLink = () => screen.queryByRole('link', { name: 'Ελληνικά' });
  const signOut = () => screen.getByRole('button', { name: 'Sign out' });

  function renderWithNavigation() {
    render(
      <UnsavedCaptureProvider>
        <SiteHeader locale="en" />
        <OwnerRow locale="en" />
        <CaptureScreen locale="en" mapStyleUrl="https://example.test/style.json" />
      </UnsavedCaptureProvider>,
    );
  }

  function expectHeld(held: boolean) {
    for (const link of [
      wallLink(),
      languageLink(),
      screen.queryByRole('link', { name: 'Ridiculous Athens' }),
      screen.queryByRole('link', { name: 'Review' }),
    ]) {
      if (held) expect(link).toBeNull();
      else expect(link).toBeInTheDocument();
    }
    expect(signOut()).toHaveProperty('disabled', held);
    expect(screen.queryByText('Save or discard the photo first.') !== null).toBe(held);
  }

  it('makes the header and Owner row unavailable until the photo is discarded', async () => {
    renderWithNavigation();
    expectHeld(false);
    await choosePhoto();
    expectHeld(true);
    fireEvent.click(screen.getByRole('button', { name: 'Discard photo' }));
    expectHeld(false);
    expect(screen.getByText('No photo yet')).toBeInTheDocument();
  });

  it('makes them work again once the City Note is saved', async () => {
    renderWithNavigation();
    await choosePhoto();
    typePoint('37.9838', '23.7275');
    await saved();
    await waitFor(() => expect(wallLink()).toBeInTheDocument());
    expectHeld(false);
  });
});

describe('CaptureScreen language', () => {
  it('shows its headings, hints and warnings in Greek', async () => {
    renderScreen('el');
    expect(screen.getByRole('heading', { name: 'Νέα καταγραφή' })).toBeInTheDocument();
    expect(screen.getByText('Επιλογή από συλλογή ή αρχεία')).toBeInTheDocument();
    await takePhoto(new File(['%PDF'], 'doc.pdf', { type: 'application/pdf' }));
    expect(screen.getByRole('alert')).toHaveTextContent('δεν είναι φωτογραφία JPEG');
    prefill({ local: '2026-03-10T10:15:30', source: 'file' });
    await choosePhoto();
    expect(screen.getByText(/ημερομηνία του αρχείου/)).toBeInTheDocument();
    type('Γεωγραφικό πλάτος', '23.7275');
    type('Γεωγραφικό μήκος', '37.9838');
    expect(screen.getByRole('status')).toHaveTextContent('εκτός Αττικής');
    type('Γεωγραφικό πλάτος', 'abc');
    expect(screen.getByRole('alert')).toHaveTextContent('χρειάζεται αριθμός');
    type(/Ώρα λήψης \(/, '2999-01-01T00:00');
    expect(screen.getByText(/δεν μπορεί να είναι στο μέλλον/)).toBeInTheDocument();
  });

  it('asks for a pin in Greek', async () => {
    mockGeolocation({ code: 1 });
    renderScreen('el');
    await takePhoto();
    expect(await screen.findByTestId('pin-reason')).toHaveTextContent('Βάλτε την πινέζα');
    expect(screen.getByRole('button', { name: 'Επιβεβαίωση πινέζας' })).toBeInTheDocument();
  });

  it('shows the outbox states in Greek', async () => {
    // Stored directly: jsdom's photo does not survive fake-indexeddb well enough to be uploaded.
    const db = await openOutbox();
    await db.clear('entries');
    const entry = {
      fields: {} as OutboxEntry['fields'],
      photo: new Blob(),
      photoName: 'p.jpg',
      attempts: 1,
      createdAt: Date.now(),
    };
    await db.put('entries', { ...entry, id: 'waiting', status: 'pending' });
    await db.put('entries', { ...entry, id: 'failed', status: 'failed', lastError: 'signed-out' });
    renderScreen('el');
    expect(await screen.findByText(/περιμένει να ανέβει/)).toBeInTheDocument();
    expect(screen.getByText(/απέτυχε: έχετε αποσυνδεθεί/)).toBeInTheDocument();
    expect(screen.getByTestId('outbox-count')).toHaveTextContent('1 σε αναμονή · 1 απέτυχε');
    expect(screen.getByRole('region', { name: 'Εξερχόμενα' })).toBeInTheDocument();
  });
});
