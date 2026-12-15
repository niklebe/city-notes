'use client';
// @feature City Note Capture (city-note-capture)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature Place Search (place-search)
// @feature Site Navigation (site-navigation)
// @feature Public Visual Design (public-visual-design)
// The Owner's capture screen (installed PWA start URL): photo, Location, optional Remark, then
// straight into the on-device outbox. A camera photo gets the device Location; a photo chosen from
// the gallery or files gets typed or pinned coordinates and an editable Captured at.
import sign from '@/components/ui/sign.module.css';
import dynamic from 'next/dynamic';
import { Label } from 'radix-ui';
import { useCallback, useEffect, useRef, useState } from 'react';
import ui from '@/components/ui/ui.module.css';
import { useHoldUnsavedCapture } from '@/components/nav/unsaved-capture';
import { checkCapturedAt, readCapturedAt } from '@/lib/capture/captured-at';
import { PIN_START } from '@/lib/capture/coordinates';
import { downscaleImage, isAcceptedImage } from '@/lib/capture/downscale';
import { requestDeviceFix, type LocationOutcome } from '@/lib/capture/location';
import { formatTime } from '@/lib/i18n';
import { city } from '@/lib/city';
import type { Locale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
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

type LocState =
  { phase: 'idle' } | { phase: 'locating' } | { phase: 'done'; outcome: LocationOutcome };

/** Which input delivered the photo; it decides where Location and Captured at come from. */
type Photo = { file: File; origin: 'camera' | 'chosen' };

const NO_COORDINATES: CoordinateText = { lat: '', lon: '' };

export function CaptureScreen({
  locale,
  mapStyleUrl,
  placeSearchUrl = '',
}: {
  locale: Locale;
  mapStyleUrl: string;
  /** The place search server; empty shows no search box. */
  placeSearchUrl?: string;
}) {
  const t = ownerMessages(locale).capture;
  const search = placeSearchUrl
    ? { url: placeSearchUrl, lang: city.languageDefs[locale]?.placeSearchLanguage, locale }
    : undefined;
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [coordinates, setCoordinates] = useState(NO_COORDINATES);
  const [capturedAt, setCapturedAt] = useState<CapturedAtDraft | null>(null);
  const [rejectedFile, setRejectedFile] = useState(false);
  const [loc, setLoc] = useState<LocState>({ phase: 'idle' });
  const [pin, setPin] = useState<{ lat: number; lon: number } | null>(null);
  const [pinConfirmed, setPinConfirmed] = useState(false);
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);
  const [entries, setEntries] = useState<OutboxEntry[]>([]);
  const locRequest = useRef<symbol | null>(null);
  const currentFile = useRef<File | null>(null);

  // Leaving the screen would lose the photo.
  useHoldUnsavedCapture(photo !== null);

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
        setPin(outcome.fix ? { lat: outcome.fix.lat, lon: outcome.fix.lon } : PIN_START);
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
      setRejectedFile(true);
      return;
    }
    setRejectedFile(false);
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
  const missing = saving
    ? null
    : !photo
      ? t.needPhoto
      : !location
        ? t.needLocation
        : capturedCheck && !('iso' in capturedCheck)
          ? t.needCapturedAt
          : null;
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
        <h1 className={`${styles.title} ${sign.plate} ${sign.heading}`}>{t.heading}</h1>
        {entries.length > 0 && (
          <p className={styles.badge} aria-live="polite" data-testid="outbox-count">
            {t.waiting(pending)}
            {failed.length ? ` · ${t.failedCount(failed.length)}` : ''}
          </p>
        )}
      </header>

      <section className={styles.photo} aria-label={t.photo}>
        {preview && !previewFailed ? (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
          <img
            src={preview}
            alt={t.previewAlt}
            className={styles.preview}
            onError={() => setPreviewFailed(true)}
          />
        ) : (
          <div className={styles.placeholder}>
            {photo ? t.noPreview(photo.file.name) : t.noPhoto}
          </div>
        )}
        <div className={styles.photoActions}>
          <Label.Root className={ui.primary} onClick={startLocating}>
            {photo?.origin === 'camera' ? t.retake : t.take}
            <input
              type="file"
              accept="image/jpeg,image/png,image/heic,image/heif,image/webp"
              capture="environment"
              className="visually-hidden"
              onChange={(e) => onFile('camera', e)}
              data-testid="camera-input"
            />
          </Label.Root>
          <Label.Root className={ui.button}>
            {t.choose}
            <input
              type="file"
              accept="image/jpeg,image/png,image/heic,image/heif,image/webp"
              className="visually-hidden"
              onChange={(e) => onFile('chosen', e)}
              data-testid="library-input"
            />
          </Label.Root>
        </div>
        {photo && (
          <button type="button" className={ui.button} disabled={saving} onClick={reset}>
            {t.discardPhoto}
          </button>
        )}
        {rejectedFile && (
          <p role="alert" className={styles.error}>
            {t.notAnImage}
          </p>
        )}
      </section>

      <section className={`${styles.location} flow`} aria-label={t.location}>
        <h2 className={styles.sectionTitle}>{t.location}</h2>
        {chosen && (
          <ManualLocation locale={locale} value={coordinates} onChange={setCoordinates}>
            {(value, onPin) => (
              <PinMap value={value} styleUrl={mapStyleUrl} onChange={onPin} search={search} />
            )}
          </ManualLocation>
        )}
        {!chosen && loc.phase === 'idle' && <p className={styles.muted}>{t.locatedLater}</p>}
        {!chosen && loc.phase === 'locating' && <p className={styles.muted}>{t.locating}</p>}
        {outcome?.kind === 'fix' && (
          <p data-testid="location-fix">{t.deviceFix(Math.round(outcome.fix.accuracyM))}</p>
        )}
        {needsPin && pin && (
          <>
            <p data-testid="pin-reason">{t.pinReason[outcome.reason]}</p>
            <PinMap
              value={pin}
              styleUrl={mapStyleUrl}
              search={search}
              onChange={(p) => {
                setPin(p);
                setPinConfirmed(false);
              }}
            />
            <button
              type="button"
              className={ui.button}
              onClick={() => setPinConfirmed(true)}
              aria-pressed={pinConfirmed}
            >
              {pinConfirmed ? t.pinConfirmed : t.confirmPin}
            </button>
          </>
        )}
      </section>

      {chosen && (
        <CapturedAtField
          locale={locale}
          draft={capturedAt}
          check={capturedCheck}
          onChange={(local) => setCapturedAt({ local, source: 'owner' })}
        />
      )}

      <section className={`${styles.remark} flow`} aria-label={t.remark}>
        <Label.Root htmlFor="remark" className={styles.sectionTitle}>
          {t.remark} <span className={styles.muted}>{t.optional}</span>
        </Label.Root>
        <textarea
          id="remark"
          className={ui.field}
          value={remark}
          maxLength={MAX_REMARK}
          rows={3}
          onChange={(e) => setRemark(e.target.value)}
          placeholder={t.remarkPlaceholder}
        />
        <p className={styles.remarkMeta}>
          <span className={styles.hint}>{t.remarkHint}</span>
          <span className={styles.counter}>
            {remark.length}/{MAX_REMARK}
          </span>
        </p>
      </section>

      <button
        type="button"
        className={`${ui.primary} ${styles.save}`}
        disabled={!canSave}
        aria-describedby={missing ? 'save-hint' : undefined}
        onClick={save}
      >
        {saving ? t.saving : t.save}
      </button>
      {missing && (
        <p id="save-hint" className={styles.hint}>
          {missing}
        </p>
      )}

      {entries.length > 0 && (
        <section className={`${styles.outbox} flow`} aria-label={t.outbox}>
          <h2 className={styles.sectionTitle}>{t.outbox}</h2>
          <ul className={styles.outboxList}>
            {entries.map((e) => (
              <li key={e.id} className={styles.outboxItem} data-status={e.status}>
                <span>
                  {formatTime(locale, e.createdAt)} ·{' '}
                  {e.status === 'pending'
                    ? t.waitingToUpload
                    : t.failedWith(t.uploadErrors[e.lastError ?? ''] ?? e.lastError ?? '')}
                </span>
                <span className={styles.outboxActions}>
                  <button
                    type="button"
                    className={ui.button}
                    onClick={() =>
                      void retryEntry(e.id)
                        .then(() => flushOutbox())
                        .then(refresh)
                    }
                  >
                    {t.retry}
                  </button>
                  <button
                    type="button"
                    className={ui.button}
                    onClick={() => void discardEntry(e.id).then(refresh)}
                  >
                    {t.discard}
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
