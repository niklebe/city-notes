'use client';
// @feature Feedback Board (feedback-board)
// @feature Public Visual Design (public-visual-design)
// Suggestion form with a Cloudflare Turnstile widget (explicit rendering). The server verifies the
// token with siteverify; the widget is reset after each attempt because tokens are single-use.
import { Label } from 'radix-ui';
import Script from 'next/script';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BODY_MAX, DISPLAY_NAME_MAX, TITLE_MAX, TITLE_MIN } from '@city-notes/core/feedback';
import { messages, type Locale } from '@/lib/i18n';
import ui from '@/components/ui/ui.module.css';
import print from '@/components/public/print.module.css';
import s from './feedback.module.css';

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

type State =
  'idle' | 'sending' | 'sent' | keyof ReturnType<typeof messages>['feedback']['form']['errors'];

export function SuggestionForm({ locale, siteKey }: { locale: Locale; siteKey: string }) {
  const t = messages(locale).feedback.form;
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const [token, setToken] = useState('');
  const [state, setState] = useState<State>('idle');
  const [scriptReady, setScriptReady] = useState(false);

  const mount = useCallback(() => {
    if (!box.current || !window.turnstile || widget.current) return;
    widget.current = window.turnstile.render(box.current, {
      sitekey: siteKey,
      language: locale,
      callback: (tok: string) => setToken(tok),
      'expired-callback': () => setToken(''),
      'error-callback': () => setToken(''),
    });
  }, [locale, siteKey]);

  useEffect(() => {
    if (scriptReady || window.turnstile) mount();
    return () => {
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [mount, scriptReady]);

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
      setToken('');
      if (widget.current) window.turnstile?.reset(widget.current);
    }
  }

  return (
    <form
      className={`${print.print} ${print.text} ${s.form}`}
      onSubmit={(e) => void onSubmit(e)}
      aria-labelledby="suggest-heading"
    >
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />
      <h2 id="suggest-heading">{t.title}</h2>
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
