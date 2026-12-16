'use client';
// @feature Feedback Board (feedback-board)
// @feature Public Visual Design (public-visual-design)
// Suggestion form with a Cloudflare Turnstile widget (explicit rendering). The server verifies the
// token with siteverify; the widget is reset after each attempt because tokens are single-use.
import { Label } from 'radix-ui';
import { useState } from 'react';
import { BODY_MAX, DISPLAY_NAME_MAX, TITLE_MAX, TITLE_MIN } from '@city-notes/core/feedback';
import { messages, type Locale } from '@/lib/i18n';
import { useTurnstile } from '@/components/ui/use-turnstile';
import ui from '@/components/ui/ui.module.css';
import s from './feedback.module.css';

type State =
  'idle' | 'sending' | 'sent' | keyof ReturnType<typeof messages>['feedback']['form']['errors'];

export function SuggestionForm({ locale, siteKey }: { locale: Locale; siteKey: string }) {
  const t = messages(locale).feedback.form;
  const { box, token, reset, script } = useTurnstile({ siteKey, language: locale });
  const [state, setState] = useState<State>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setState('sending');
    try {
      const res = await fetch('/api/feedback/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.get('title'),
          body: data.get('body'),
          displayName: data.get('displayName'),
          token,
        }),
      });
      if (res.status === 201) {
        form.reset();
        setState('sent');
      } else {
        const err = ((await res.json().catch(() => ({}))) as { error?: string }).error;
        setState(
          err === 'invalid' || err === 'turnstile' || err === 'rate-limited' ? err : 'unknown',
        );
      }
    } catch {
      setState('unknown');
    } finally {
      reset();
    }
  }

  return (
    <form className={s.form} onSubmit={(e) => void onSubmit(e)}>
      {script}
      <Label.Root className={s.field}>
        <span>{t.title}</span>
        <input
          className={ui.field}
          name="title"
          required
          minLength={TITLE_MIN}
          maxLength={TITLE_MAX}
          aria-describedby="title-hint"
        />
        <small id="title-hint">{t.titleHint}</small>
      </Label.Root>
      <Label.Root className={s.field}>
        <span>{t.body}</span>
        <textarea
          className={ui.field}
          name="body"
          rows={4}
          maxLength={BODY_MAX}
          aria-describedby="body-hint"
        />
        <small id="body-hint">{t.bodyHint}</small>
      </Label.Root>
      <Label.Root className={s.field}>
        <span>{t.displayName}</span>
        <input
          className={ui.field}
          name="displayName"
          maxLength={DISPLAY_NAME_MAX}
          autoComplete="nickname"
          aria-describedby="name-hint"
        />
        <small id="name-hint">{t.displayNameHint}</small>
      </Label.Root>
      <div ref={box} className={s.turnstile} />
      <button
        type="submit"
        className={`${ui.primary} ${s.submit}`}
        disabled={state === 'sending' || !token}
      >
        {state === 'sending' ? t.sending : t.submit}
      </button>
      <p role="status" className={s.formStatus} data-state={state}>
        {state === 'sent'
          ? t.thanks
          : state in t.errors
            ? t.errors[state as keyof typeof t.errors]
            : ''}
      </p>
    </form>
  );
}
