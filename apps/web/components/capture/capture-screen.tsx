'use client';
// @feature City Note Capture (city-note-capture)
// The Owner's capture screen (installed PWA start URL): photo, Location, optional Remark, then
// straight into the on-device outbox.
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { downscaleImage, isAcceptedImage } from '@/lib/capture/downscale';
import { requestDeviceFix, type LocationOutcome } from '@/lib/capture/location';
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
/** Syntagma Square: where the pin starts when no fix exists at all. */
const ATHENS_CENTRE = { lat: 37.9755, lon: 23.7348 };

const PIN_REASON: Record<string, string> = {
  denied: 'Location permission is off. Place the pin on the map.',
  timeout: 'No location fix in time. Place the pin on the map.',
  unavailable: 'Location is unavailable. Place the pin on the map.',
  'poor-accuracy': 'The location fix is rough. Drag the pin to the right spot and confirm.',
};

type LocState =
  { phase: 'idle' } | { phase: 'locating' } | { phase: 'done'; outcome: LocationOutcome };

export function CaptureScreen({ mapStyleUrl }: { mapStyleUrl: string }) {
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [loc, setLoc] = useState<LocState>({ phase: 'idle' });
  const [pin, setPin] = useState<{ lat: number; lon: number } | null>(null);
  const [pinConfirmed, setPinConfirmed] = useState(false);
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);
  const [entries, setEntries] = useState<OutboxEntry[]>([]);
  const locRequest = useRef<Promise<void> | null>(null);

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
    setLoc({ phase: 'locating' });
    locRequest.current = requestDeviceFix().then((outcome) => {
      setLoc({ phase: 'done', outcome });
      if (outcome.kind === 'needs-pin')
        setPin(outcome.fix ? { lat: outcome.fix.lat, lon: outcome.fix.lon } : ATHENS_CENTRE);
    });
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!isAcceptedImage(file)) {
      setPhotoError('That file is not a JPEG, PNG, HEIC or WebP photo.');
      return;
    }
    setPhotoError(null);
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  const outcome = loc.phase === 'done' ? loc.outcome : null;
  const needsPin = outcome?.kind === 'needs-pin';
  const location =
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
  const canSave = !!photo && !!location && !saving;

  const reset = () => {
    setPhoto(null);
    setPreview(null);
    setLoc({ phase: 'idle' });
    setPin(null);
    setPinConfirmed(false);
    setRemark('');
    locRequest.current = null;
  };

  const save = async () => {
    if (!photo || !location) return;
    setSaving(true);
    try {
      const id = crypto.randomUUID();
      const blob = await downscaleImage(photo);
      await addToOutbox({
        id,
        photo: blob,
        photoName: blob.type === 'image/jpeg' ? `${id}.jpg` : photo.name,
        fields: {
          id,
          capturedAt: new Date(photo.lastModified || Date.now()).toISOString(),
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
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
          <img src={preview} alt="Captured photo preview" className={styles.preview} />
        ) : (
          <div className={styles.placeholder}>No photo yet</div>
        )}
        <div className={styles.photoActions}>
          <label className={styles.primary} onClick={startLocating}>
            {photo ? 'Retake' : 'Take photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/heic,image/heif,image/webp"
              capture="environment"
              className="visually-hidden"
              onChange={onFile}
              data-testid="camera-input"
            />
          </label>
          <label className={styles.secondary} onClick={startLocating}>
            Choose from library
            <input
              type="file"
              accept="image/jpeg,image/png,image/heic,image/heif,image/webp"
              className="visually-hidden"
              onChange={onFile}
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
        {loc.phase === 'idle' && <p className={styles.muted}>Located when you take the photo.</p>}
        {loc.phase === 'locating' && <p className={styles.muted}>Finding your location…</p>}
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
