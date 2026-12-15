'use client';
// @feature City Note Capture (city-note-capture)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature Site Navigation (site-navigation)
// @feature Public Visual Design (public-visual-design)
// The offline page is one precached page for every address, so it carries every Site Language and,
// once its script runs, keeps the one the address, the remembered choice or the browser asks for.
// The service worker could not choose: it cannot read cookies in every browser.
import sign from '@/components/ui/sign.module.css';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { SiteHeader } from '@/components/nav/site-header';
import print from '@/components/public/print.module.css';
import ui from '@/components/ui/ui.module.css';
import { listOutbox } from '@/lib/capture/outbox';
import { city } from '@/lib/city';
import { DEFAULT_LOCALE, LOCALES, offlineLocale, type Locale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';

const subscribe = () => () => {};
const wanted = () => offlineLocale(location.pathname, document.cookie, navigator.languages);

export function OfflineNotice() {
  const locale = useSyncExternalStore<Locale | null>(subscribe, wanted, () => null);
  // The outbox note is for whoever has captures waiting; everyone else only sees the plain page.
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    listOutbox()
      .then((entries) => setWaiting(entries.length > 0))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!locale) return;
    document.documentElement.lang = locale;
    document.title = `${ownerMessages(locale).titles.offline} · ${city.siteName[locale]}`;
  }, [locale]);

  return (
    <>
      <SiteHeader locale={locale ?? DEFAULT_LOCALE} languageSwitch={false} markCurrent={false} />
      <main className="u-container flow" style={{ paddingBlock: 'var(--space-xl)' }}>
        {LOCALES.filter((l) => !locale || l === locale).map((l) => {
          const t = ownerMessages(l).offline;
          return (
            <section key={l} lang={l} className={`${print.print} ${print.text} flow`}>
              <h1 className={`${sign.plate} ${sign.heading}`}>{t.heading}</h1>
              <p>{t.lead}</p>
              {waiting && <p>{t.body}</p>}
              <p>
                <button type="button" className={ui.button} onClick={() => location.reload()}>
                  {t.retry}
                </button>
              </p>
            </section>
          );
        })}
      </main>
    </>
  );
}
