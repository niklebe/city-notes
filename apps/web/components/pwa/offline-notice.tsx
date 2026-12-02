'use client';
// @feature City Note Capture (city-note-capture)
// @feature Owner Interface Language (owner-interface-language)
// The offline page is one precached page for every address, so it carries both languages and,
// once its script runs, keeps the one the address, the remembered choice or the browser asks for.
// The service worker could not choose: it cannot read cookies in every browser.
import { useEffect, useSyncExternalStore } from 'react';
import { LOCALES, offlineLocale, type Locale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';

const subscribe = () => () => {};
const wanted = () => offlineLocale(location.pathname, document.cookie, navigator.languages);

export function OfflineNotice() {
  const locale = useSyncExternalStore<Locale | null>(subscribe, wanted, () => null);

  useEffect(() => {
    if (!locale) return;
    document.documentElement.lang = locale;
    document.title = `${ownerMessages(locale).titles.offline} · Rediculous Athens`;
  }, [locale]);

  return LOCALES.filter((l) => !locale || l === locale).map((l) => {
    const t = ownerMessages(l).offline;
    return (
      <section key={l} lang={l} className="flow">
        <h1>{t.heading}</h1>
        <p>{t.body}</p>
      </section>
    );
  });
}
