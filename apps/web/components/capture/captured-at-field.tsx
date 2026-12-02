'use client';
// @feature City Note Capture (city-note-capture)
// Editable Captured at (Athens time) for a photo chosen from the gallery or files, saying where the
// prefilled value came from.
import type { CapturedAtCheck, CapturedAtPrefill } from '@/lib/capture/captured-at';
import styles from './capture.module.css';

export type CapturedAtDraft = { local: string; source: CapturedAtPrefill['source'] | 'owner' };

const HINT = {
  photo: 'From the capture time recorded in the photo.',
  file: 'The photo records no capture time, so this is the file’s date. Please check it.',
  owner: 'Entered by you.',
};

const PROBLEM = {
  empty: 'Enter when the photo was taken.',
  future: 'Captured at cannot be in the future.',
};

export function CapturedAtField({
  draft,
  check,
  onChange,
}: {
  /** Null while the photo is still being read. */
  draft: CapturedAtDraft | null;
  check: CapturedAtCheck | null;
  onChange: (local: string) => void;
}) {
  const problem = draft && check && 'problem' in check ? check.problem : null;
  return (
    <section className={`${styles.location} flow`} aria-label="Captured at">
      <label htmlFor="captured-at" className={styles.sectionTitle}>
        Captured at <span className={styles.muted}>(Athens time)</span>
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
        {draft ? HINT[draft.source] : 'Reading the photo…'}
      </p>
      {problem && (
        <p role="alert" className={styles.error}>
          {PROBLEM[problem]}
        </p>
      )}
    </section>
  );
}
