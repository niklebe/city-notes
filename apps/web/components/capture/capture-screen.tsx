'use client';
// @feature City Note Capture (city-note-capture)
// The Owner's capture screen (installed PWA start URL): photo, Location, optional Remark, then
// straight into the on-device outbox. A camera photo gets the device Location; a photo chosen from
// the gallery or files gets typed or pinned coordinates and an editable Captured at.
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { checkCapturedAt, readCapturedAt } from '@/lib/capture/captured-at';
import { ATHENS_CENTRE } from '@/lib/capture/coordinates';
import { downscaleImage, isAcceptedImage } from '@/lib/capture/downscale';
import { requestDeviceFix, type LocationOutcome } from '@/lib/capture/location';
import { CapturedAtField, type CapturedAtDraft } from './captured-at-field';
import { ManualLocation, readPoint, type CoordinateText } from './manual-location';
import {
  addToOutbox,
  discardEntry,
  flushOutbox,
  installOutboxTriggers,
  listOutbox,
  retryEntry,
  type OutboxEntry,
} from '@/lib/capture/outbox';
import styles from './capture.module.css';

const PinMap = dynamic(() => import('./pin-map'), {
  ssr: false,
  loading: () => <div className={styles.map} />,
});

const MAX_REMARK = 500;
const PIN_REASON: Record<string, string> = {
  denied: 'Location permission is off. Place the pin on the map.',
  timeout: 'No location fix in time. Place the pin on the map.',
  unavailable: 'Location is unavailable. Place the pin on the map.',
  'poor-accuracy': 'The location fix is rough. Drag the pin to the right spot and confirm.',
};

type LocState =
  { phase: 'idle' } | { phase: 'locating' } | { phase: 'done'; outcome: LocationOutcome };

/** Which input delivered the photo; it decides where Location and Captured at come from. */
type Photo = { file: File; origin: 'camera' | 'chosen' };

const NO_COORDINATES: CoordinateText = { lat: '', lon: '' };

export function CaptureScreen({ mapStyleUrl }: { mapStyleUrl: string }) {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [coordinates, setCoordinates] = useState(NO_COORDINATES);
  const [capturedAt, setCapturedAt] = useState<CapturedAtDraft | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [loc, setLoc] = useState<LocState>({ phase: 'idle' });
  const [pin, setPin] = useState<{ lat: number; lon: number } | null>(null);
  const [pinConfirmed, setPinConfirmed] = useState(false);
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);
  const [entries, setEntries] = useState<OutboxEntry[]>([]);
  const locRequest = useRef<symbol | null>(null);
  const currentFile = useRef<File | null>(null);

  const refresh = useCallback(() => void listOutbox().then(setEntries), []);

  useEffect(() => {
    refresh();
    void flushOutbox().then(refresh);
    return installOutboxTriggers(refresh);
  }, [refresh]);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  // Start geolocation on the tap that opens the camera, so the fix is ready with the photo.
  const startLocating = () => {
    if (locRequest.current) return;
    const request = Symbol();
    locRequest.current = request;
    setLoc({ phase: 'locating' });
    void requestDeviceFix().then((outcome) => {
      if (locRequest.current !== request) return; // that camera draft is gone
      setLoc({ phase: 'done', outcome });
      if (outcome.kind === 'needs-pin')
        setPin(outcome.fix ? { lat: outcome.fix.lat, lon: outcome.fix.lon } : ATHENS_CENTRE);
    });
  };

  const forgetDeviceFix = () => {
    locRequest.current = null;
    setLoc({ phase: 'idle' });
    setPin(null);
    setPinConfirmed(false);
  };

  const onFile = (origin: Photo['origin'], e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!isAcceptedImage(file)) {
      setPhotoError('That file is not a JPEG, PNG, HEIC or WebP photo.');
      return;
    }
    setPhotoError(null);
    setPhoto({ file, origin });
    setPreview(URL.createObjectURL(file));
    setPreviewFailed(false);
    setCoordinates(NO_COORDINATES);
    setCapturedAt(null);
    currentFile.current = file;
    if (origin === 'camera') return;
    forgetDeviceFix();
    void readCapturedAt(file).then((prefill) => {
      // Never over a newer photo, or over what the Owner has already typed.
      if (currentFile.current === file) setCapturedAt((typed) => typed ?? prefill);
    });
  };

  const chosen = photo?.origin === 'chosen';
  const outcome = !chosen && loc.phase === 'done' ? loc.outcome : null;
  const needsPin = outcome?.kind === 'needs-pin';
  const deviceLocation =
    outcome?.kind === 'fix'
      ? {
          lat: outcome.fix.lat,
          lon: outcome.fix.lon,
          accuracyM: outcome.fix.accuracyM,
          source: 'device' as const,
        }
      : needsPin && pin && pinConfirmed
        ? { lat: pin.lat, lon: pin.lon, accuracyM: undefined, source: 'manual-pin' as const }
        : null;
  const point = chosen ? readPoint(coordinates) : null;
  const location = chosen
    ? point && { ...point, accuracyM: undefined, source: 'manual-pin' as const }
    : deviceLocation;
  const capturedCheck = chosen ? checkCapturedAt(capturedAt?.local ?? '') : null;
  const canSave = !!photo && !!location && (!capturedCheck || 'iso' in capturedCheck) && !saving;

  const reset = () => {
    setPhoto(null);
    setPreview(null);
    setCoordinates(NO_COORDINATES);
    setCapturedAt(null);
    currentFile.current = null;
    forgetDeviceFix();
    setRemark('');
  };

  const save = async () => {
    if (!photo || !location) return;
    const { file } = photo;
    const taken =
      capturedCheck && 'iso' in capturedCheck
        ? capturedCheck.iso
        : new Date(file.lastModified || Date.now()).toISOString();
    setSaving(true);
    try {
      const id = crypto.randomUUID();
      const blob = await downscaleImage(file);
      await addToOutbox({
        id,
        photo: blob,
        photoName: blob.type === 'image/jpeg' ? `${id}.jpg` : file.name,
        fields: {
          id,
          capturedAt: taken,
          lat: location.lat,
          lon: location.lon,
          accuracyM: location.accuracyM,
          locationSource: location.source,
          remark: remark.trim() || undefined,
        },
      });
      reset();
      refresh();
      void flushOutbox().then(refresh);
    } finally {
      setSaving(false);
    }
  };

  const pending = entries.filter((e) => e.status === 'pending').length;
  const failed = entries.filter((e) => e.status === 'failed');

  return (
    <div className={`${styles.screen} flow`}>
      <header className={styles.header}>
        <h1 className={styles.title}>New City Note</h1>
        {entries.length > 0 && (
          <p className={styles.badge} aria-live="polite" data-testid="outbox-count">
            {pending} waiting{failed.length ? ` · ${failed.length} failed` : ''}
          </p>
        )}
      </header>

      <section className={styles.photo} aria-label="Photo">
        {preview && !previewFailed ? (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
          <img
            src={preview}
            alt="Captured photo preview"
            className={styles.preview}
            onError={() => setPreviewFailed(true)}
          />
        ) : (
          <div className={styles.placeholder}>
            {photo ? `${photo.file.name} (no preview in this browser)` : 'No photo yet'}
          </div>
        )}
        <div className={styles.photoActions}>
          <label className={styles.primary} onClick={startLocating}>
            {photo?.origin === 'camera' ? 'Retake' : 'Take photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/heic,image/heif,image/webp"
              capture="environment"
              className="visually-hidden"
              onChange={(e) => onFile('camera', e)}
              data-testid="camera-input"
            />
          </label>
          <label className={styles.secondary}>
            Choose from gallery or files
            <input
              type="file"
              accept="image/jpeg,image/png,image/heic,image/heif,image/webp"
              className="visually-hidden"
              onChange={(e) => onFile('chosen', e)}
              data-testid="library-input"
            />
          </label>
        </div>
        {photoError && (
          <p role="alert" className={styles.error}>
            {photoError}
          </p>
        )}
      </section>

      <section className={`${styles.location} flow`} aria-label="Location">
        <h2 className={styles.sectionTitle}>Location</h2>
        {chosen && (
          <ManualLocation value={coordinates} onChange={setCoordinates}>
            {(value, onPin) => <PinMap value={value} styleUrl={mapStyleUrl} onChange={onPin} />}
          </ManualLocation>
        )}
        {!chosen && loc.phase === 'idle' && (
          <p className={styles.muted}>Located when you take the photo.</p>
        )}
        {!chosen && loc.phase === 'locating' && (
          <p className={styles.muted}>Finding your location…</p>
        )}
        {outcome?.kind === 'fix' && (
          <p data-testid="location-fix">Device location, ±{Math.round(outcome.fix.accuracyM)} m</p>
        )}
        {needsPin && pin && (
          <>
            <p data-testid="pin-reason">{PIN_REASON[outcome.reason]}</p>
            <PinMap
              value={pin}
              styleUrl={mapStyleUrl}
              onChange={(p) => {
                setPin(p);
                setPinConfirmed(false);
              }}
            />
            <button
              type="button"
              className={pinConfirmed ? styles.confirmed : styles.secondary}
              onClick={() => setPinConfirmed(true)}
              aria-pressed={pinConfirmed}
            >
              {pinConfirmed ? 'Pin confirmed' : 'Confirm pin'}
            </button>
          </>
        )}
      </section>

      {chosen && (
        <CapturedAtField
          draft={capturedAt}
          check={capturedCheck}
          onChange={(local) => setCapturedAt({ local, source: 'owner' })}
        />
      )}

      <section className="flow" aria-label="Remark">
        <label htmlFor="remark" className={styles.sectionTitle}>
          Remark <span className={styles.muted}>(optional)</span>
        </label>
        <textarea
          id="remark"
          className={styles.textarea}
          value={remark}
          maxLength={MAX_REMARK}
          rows={3}
          onChange={(e) => setRemark(e.target.value)}
          placeholder="Anything the photo doesn't show"
        />
        <p className={styles.counter}>
          {remark.length}/{MAX_REMARK}
        </p>
      </section>

      <button type="button" className={styles.save} disabled={!canSave} onClick={save}>
        {saving ? 'Saving…' : 'Save City Note'}
      </button>

      {entries.length > 0 && (
        <section className={`${styles.outbox} flow`} aria-label="Outbox">
          <h2 className={styles.sectionTitle}>Outbox</h2>
          <ul className={styles.outboxList}>
            {entries.map((e) => (
              <li key={e.id} className={styles.outboxItem} data-status={e.status}>
                <span>
                  {new Date(e.createdAt).toLocaleTimeString()} ·{' '}
                  {e.status === 'pending' ? 'waiting to upload' : `failed: ${e.lastError}`}
                </span>
                <span className={styles.outboxActions}>
                  <button
                    type="button"
                    onClick={() =>
                      void retryEntry(e.id)
                        .then(() => flushOutbox())
                        .then(refresh)
                    }
                  >
                    Retry
                  </button>
                  <button type="button" onClick={() => void discardEntry(e.id).then(refresh)}>
                    Discard
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
