'use client';
// @feature City Note Reports (city-note-reports)
// @feature Public Visual Design (public-visual-design)
// The Report control at the end of a City Note's details (ADR 0032): a quiet button that opens a
// dialog with one reason, an optional text (required for "other"), Turnstile and a submit. The
// form, and with it the Turnstile script, mounts only when the dialog opens. After a Report that
// hid the City Note, closing the dialog refreshes the page, which then shows it as gone.
import { Flag, X } from 'lucide-react';
import { Dialog, Label } from 'radix-ui';
import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import { REPORT_REASONS, REPORT_TEXT_MAX, type ReportReason } from '@city-notes/core/reports';
import { messages, type Locale } from '@/lib/i18n';
import { IconButton } from '@/components/ui/icon-button';
import { useTurnstile } from '@/components/ui/use-turnstile';
import ui from '@/components/ui/ui.module.css';
import s from './report.module.css';

type Errors = ReturnType<typeof messages>['report']['errors'];
type State = 'idle' | 'sending' | 'hidden' | 'passed' | keyof Errors;

export function ReportDialog({
  locale,
  noteId,
  siteKey,
}: {
  locale: Locale;
  noteId: string;
  siteKey: string;
}) {
  const t = messages(locale).report;
  const router = useRouter();
  const [hid, setHid] = useState(false);

  return (
    <Dialog.Root
      onOpenChange={(open) => {
        if (!open && hid) router.refresh();
      }}
    >
      <Dialog.Trigger asChild>
        <button type="button" className={s.trigger}>
          <Flag size={14} aria-hidden strokeWidth={1.75} />
          {t.open}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={s.overlay} />
        <Dialog.Content className={s.dialog}>
          <div className={s.head}>
            <Dialog.Title>{t.title}</Dialog.Title>
            <Dialog.Close asChild>
              <IconButton label={t.close} icon={X} />
            </Dialog.Close>
          </div>
          <Dialog.Description className={s.intro}>{t.intro}</Dialog.Description>
          <ReportForm
            locale={locale}
            noteId={noteId}
            siteKey={siteKey}
            onHidden={() => setHid(true)}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function ReportForm({
  locale,
  noteId,
  siteKey,
  onHidden,
}: {
  locale: Locale;
  noteId: string;
  siteKey: string;
  onHidden: () => void;
}) {
  const t = messages(locale).report;
  const ids = useId();
  const { box, token, reset, script } = useTurnstile({ siteKey, language: locale });
  const [reason, setReason] = useState<ReportReason | ''>('');
  const [text, setText] = useState('');
  const [state, setState] = useState<State>('idle');
  const required = reason === 'other';

  if (state === 'hidden' || state === 'passed') {
    return (
      <p role="status" className={s.done}>
        {state === 'hidden' ? t.hidden : t.passed}
      </p>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    try {
      const res = await fetch(`/api/notes/${noteId}/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, text, token }),
      });
      if (res.status === 201) {
        const { hidden } = (await res.json()) as { hidden: boolean };
        if (hidden) onHidden();
        setState(hidden ? 'hidden' : 'passed');
        return;
      }
      const err = ((await res.json().catch(() => ({}))) as { error?: string }).error;
      setState(err && err in t.errors ? (err as keyof Errors) : 'unknown');
    } catch {
      setState('unknown');
    } finally {
      reset();
    }
  }

  return (
    <form className={s.form} onSubmit={(e) => void onSubmit(e)}>
      {script}
      <fieldset className={s.reasons}>
        <legend>{t.reason}</legend>
        {REPORT_REASONS.map((r) => (
          <label key={r} className={s.reason}>
            <input
              type="radio"
              name="reason"
              value={r}
              required
              checked={reason === r}
              onChange={() => setReason(r)}
            />
            <span>{t.reasons[r]}</span>
          </label>
        ))}
      </fieldset>
      <Label.Root className={s.field}>
        <span>{required ? t.textRequired : t.text}</span>
        <textarea
          className={ui.field}
          name="text"
          rows={3}
          maxLength={REPORT_TEXT_MAX}
          required={required}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-describedby={`${ids}-hint`}
        />
        <small id={`${ids}-hint`} aria-live="polite">
          {t.textHint(REPORT_TEXT_MAX - text.length)}
        </small>
      </Label.Root>
      <div ref={box} className={s.turnstile} />
      <button
        type="submit"
        className={`${ui.primary} ${s.submit}`}
        disabled={state === 'sending' || !token || !reason}
      >
        {state === 'sending' ? t.sending : t.submit}
      </button>
      <p role="status" className={s.status} data-error={state in t.errors || undefined}>
        {state in t.errors ? t.errors[state as keyof Errors] : ''}
      </p>
    </form>
  );
}
