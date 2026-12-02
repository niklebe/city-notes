'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Owner Interface Language (owner-interface-language)
// The visible language switch. It remembers the choice in a first-party cookie set here in the
// browser, so public (cached) responses never carry Set-Cookie.
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE_S,
  switchLocalePath,
  type Locale,
} from '@/lib/i18n/locales';

type Props = { locale: Locale; label: string };

function Switch({ locale, label }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const to: Locale = locale === 'el' ? 'en' : 'el';
  const href = switchLocalePath(pathname, search ? `?${search}` : '', to);
  return (
    <a
      href={href}
      hrefLang={to}
      lang={to}
      onClick={(e) => {
        e.preventDefault();
        document.cookie = `${LOCALE_COOKIE}=${to}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE_S}; SameSite=Lax`;
        router.push(href);
      }}
    >
      {label}
    </a>
  );
}

export function LocaleSwitch(props: Props) {
  return (
    <Suspense
      fallback={
        <a
          href={`/${props.locale === 'el' ? 'en' : 'el'}`}
          lang={props.locale === 'el' ? 'en' : 'el'}
        >
          {props.label}
        </a>
      }
    >
      <Switch {...props} />
    </Suspense>
  );
}
