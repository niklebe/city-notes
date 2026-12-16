'use client';
// @feature Feedback Board (feedback-board)
// @feature City Note Reports (city-note-reports)
// A Cloudflare Turnstile widget, rendered explicitly into `box` once the script is ready
// (docs/vendor/cloudflare/turnstile-get-started-client-side-rendering-index.md). Tokens are
// single-use: call `reset` after every attempt. Render `script` beside the box; the script loads
// only when a component using this hook mounts.
import Script from 'next/script';
import { useCallback, useEffect, useRef, useState } from 'react';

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

export function useTurnstile({ siteKey, language }: { siteKey: string; language: string }) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const [token, setToken] = useState('');
  const [scriptReady, setScriptReady] = useState(false);

  const mount = useCallback(() => {
    if (!box.current || !window.turnstile || widget.current) return;
    widget.current = window.turnstile.render(box.current, {
      sitekey: siteKey,
      language,
      callback: (tok: string) => setToken(tok),
      'expired-callback': () => setToken(''),
      'error-callback': () => setToken(''),
    });
  }, [language, siteKey]);

  useEffect(() => {
    if (scriptReady || window.turnstile) mount();
    return () => {
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [mount, scriptReady]);

  const reset = useCallback(() => {
    setToken('');
    if (widget.current) window.turnstile?.reset(widget.current);
  }, []);

  const script = (
    <Script
      src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
      strategy="afterInteractive"
      onReady={() => setScriptReady(true)}
    />
  );

  return { box, token, reset, script };
}
