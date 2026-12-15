'use client';
// @feature Site Navigation (site-navigation)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature Public Visual Design (public-visual-design)
// The one header of every page: public, Owner, offline and not-found. It reads only the public
// catalogue, so public pages ship no Owner text.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { LocaleSwitch } from '@/components/public/locale-switch';
import { city } from '@/lib/city';
import { messages } from '@/lib/i18n';
import { LOCALES, type Locale } from '@/lib/i18n/locales';
import { isCurrent } from './current';
import sign from '@/components/ui/sign.module.css';
import s from './site-header.module.css';
import { useUnsavedCapture } from './unsaved-capture';

type Props = {
  locale: Locale;
  /** Off where there is no address to keep, as on the offline page. */
  languageSwitch?: boolean;
  /** Off where the address says nothing about the page shown, as on the offline page. */
  markCurrent?: boolean;
};

function Header({ locale, languageSwitch = true, pathname }: Props & { pathname: string | null }) {
  const held = useUnsavedCapture();
  const t = messages(locale);
  const home = `/${locale}`;

  const entry = (href: string, text: string, exact?: boolean) =>
    held ? (
      <span
        className={`${sign.plate} ${sign.green} ${sign.arrow} ${sign.faded}`}
        aria-disabled="true"
      >
        {text}
      </span>
    ) : (
      <Link
        className={`${sign.plate} ${sign.green} ${sign.arrow}`}
        href={href}
        aria-current={pathname && isCurrent(pathname, href, exact) ? 'page' : undefined}
      >
        {text}
      </Link>
    );

  return (
    <header className={s.header}>
      {held ? (
        <span
          className={`${s.brand} ${sign.plate} ${sign.blue} ${sign.faded}`}
          aria-disabled="true"
        >
          {t.site.name}
        </span>
      ) : (
        <Link className={`${s.brand} ${sign.plate} ${sign.blue}`} href={home}>
          {t.site.name}
        </Link>
      )}
      <nav className={s.nav} aria-label={t.site.name}>
        {entry(home, t.site.nav.wall, true)}
        {entry(`${home}/feedback`, t.site.nav.feedback)}
      </nav>
      {languageSwitch && (
        <div className={s.lang}>
          {held ? (
            LOCALES.filter((l) => l !== locale).map((l) => (
              <span key={l} className={s.unavailable} aria-disabled="true" lang={l}>
                {city.languageDefs[l]?.nativeName ?? l}
              </span>
            ))
          ) : (
            <LocaleSwitch locale={locale} />
          )}
        </div>
      )}
    </header>
  );
}

function AtPath(props: Props) {
  return <Header {...props} pathname={usePathname()} />;
}

export function SiteHeader({ markCurrent = true, ...props }: Props) {
  const unmarked = <Header {...props} pathname={null} />;
  if (!markCurrent) return unmarked;
  // The path is not known while a page with parameters prerenders: the same entries, unmarked.
  return (
    <Suspense fallback={unmarked}>
      <AtPath {...props} />
    </Suspense>
  );
}
