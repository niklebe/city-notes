'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// The visible language switch: a link to the other language, a short list where a city has more,
// nothing where it has one. It remembers the choice in a first-party cookie set here in the
// browser, so public (cached) responses never carry Set-Cookie.
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { noteIdIn } from './detail-context';
import { city } from '@/lib/city';
import { messages } from '@/lib/i18n';
import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE_S,
  SITE,
  switchLocalePath,
  type Locale,
  type SiteLanguages,
} from '@/lib/i18n/locales';

type Props = { locale: Locale; site?: SiteLanguages };

const nativeName = (l: Locale) => city.languageDefs[l]?.nativeName ?? l;

/** The links to the other Site Languages; `link` renders one. */
function Choices({ locale, site = SITE, link }: Props & { link: (to: Locale) => React.ReactNode }) {
  const others = site.languages.filter((l) => l !== locale);
  if (others.length < 2) return others.map(link);
  return (
    <span role="group" aria-label={messages(locale).site.language} style={{ display: 'contents' }}>
      {others.map(link)}
    </span>
  );
}

function Switch(props: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  return (
    <Choices
      {...props}
      link={(to) => {
        const href = switchLocalePath(pathname, search ? `?${search}` : '', to, props.site);
        return (
          <a
            key={to}
            href={href}
            hrefLang={to}
            lang={to}
            onClick={(e) => {
              document.cookie = `${LOCALE_COOKIE}=${to}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE_S}; SameSite=Lax`;
              // A client navigation to a City Note's address is intercepted as details over the
              // page already shown, in the old language: load the document instead (ADR 0023).
              if (noteIdIn(pathname)) return;
              e.preventDefault();
              router.push(href);
            }}
          >
            {nativeName(to)}
          </a>
        );
      }}
    />
  );
}

export function LocaleSwitch(props: Props) {
  return (
    <Suspense
      fallback={
        <Choices
          {...props}
          link={(to) => (
            <a key={to} href={`/${to}`} lang={to}>
              {nativeName(to)}
            </a>
          )}
        />
      }
    >
      <Switch {...props} />
    </Suspense>
  );
}
