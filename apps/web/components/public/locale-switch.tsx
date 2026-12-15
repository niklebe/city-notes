'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature Site Navigation (site-navigation)
// The language entries of the header's menu: a globe, then the short code of each Site Language with
// the current one marked, nothing where a city has one language. It remembers the choice in a
// first-party cookie set here in the browser, so public (cached) responses never carry Set-Cookie.
import { Globe } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { DropdownMenu } from 'radix-ui';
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
import s from '@/components/nav/site-menu.module.css';

type Props = { locale: Locale; held?: boolean; site?: SiteLanguages };

const shortLabel = (l: Locale) => city.languageDefs[l]?.shortLabel ?? l.toUpperCase();

/** The row of languages; `link` renders the entry for one. */
function Row({
  locale,
  site = SITE,
  link,
}: Pick<Props, 'locale' | 'site'> & { link: (to: Locale, current: boolean) => React.ReactNode }) {
  if (site.languages.length < 2) return null;
  return (
    <div role="group" aria-label={messages(locale).site.language} className={s.languages}>
      <Globe size={20} aria-hidden strokeWidth={1.75} />
      {site.languages.map((l, i) => (
        <span key={l} className={s.language}>
          {i > 0 && <span aria-hidden className={s.slash}>/</span>}
          {link(l, l === locale)}
        </span>
      ))}
    </div>
  );
}

function Switch({ held, ...props }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  return (
    <Row
      {...props}
      link={(to, current) => {
        const href = switchLocalePath(pathname, search ? `?${search}` : '', to, props.site);
        return (
          <DropdownMenu.Item asChild disabled={held}>
            <a
              href={held ? undefined : href}
              hrefLang={to}
              lang={to}
              aria-current={current ? 'true' : undefined}
              aria-disabled={held || undefined}
              className={s.code}
              onClick={(e) => {
                if (held) return;
                document.cookie = `${LOCALE_COOKIE}=${to}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE_S}; SameSite=Lax`;
                // A client navigation to a City Note's address is intercepted as details over the
                // page already shown, in the old language: load the document instead (ADR 0023).
                if (noteIdIn(pathname)) return;
                e.preventDefault();
                router.push(href);
              }}
            >
              {shortLabel(to)}
            </a>
          </DropdownMenu.Item>
        );
      }}
    />
  );
}

export function LocaleItems(props: Props) {
  return (
    <Suspense
      fallback={
        <Row
          {...props}
          link={(to, current) => (
            <a
              href={`/${to}`}
              lang={to}
              className={s.code}
              aria-current={current ? 'true' : undefined}
            >
              {shortLabel(to)}
            </a>
          )}
        />
      }
    >
      <Switch {...props} />
    </Suspense>
  );
}
