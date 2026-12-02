'use client';
// @feature City Note Capture (city-note-capture)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// Editable Captured at (in the city's time zone) for a photo chosen from the gallery or files, saying where the
// prefilled value came from.
import type { CapturedAtCheck, CapturedAtPrefill } from '@/lib/capture/captured-at';
import type { Locale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import styles from './capture.module.css';

export type CapturedAtDraft = { local: string; source: CapturedAtPrefill['source'] | 'owner' };

export function CapturedAtField({
  locale,
  draft,
  check,
  onChange,
}: {
  locale: Locale;
  /** Null while the photo is still being read. */
  draft: CapturedAtDraft | null;
  check: CapturedAtCheck | null;
  onChange: (local: string) => void;
}) {
  const t = ownerMessages(locale).capturedAt;
  const problem = draft && check && 'problem' in check ? check.problem : null;
  return (
    <section className={`${styles.location} flow`} aria-label={t.label}>
      <label htmlFor="captured-at" className={styles.sectionTitle}>
        {t.label} <span className={styles.muted}>{t.zone}</span>
      </label>
      <input
        id="captured-at"
        type="datetime-local"
        step={1}
        className={styles.input}
        value={draft?.local ?? ''}
        aria-invalid={!!problem}
        aria-describedby="captured-at-hint"
        onChange={(e) => onChange(e.target.value)}
      />
      <p id="captured-at-hint" className={styles.hint}>
        {draft ? t.hint[draft.source] : t.reading}
      </p>
      {problem && (
        <p role="alert" className={styles.error}>
          {t.problem[problem]}
        </p>
      )}
    </section>
  );
}
