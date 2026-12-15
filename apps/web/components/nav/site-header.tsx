'use client';
// @feature Site Navigation (site-navigation)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature Public Visual Design (public-visual-design)
// The one header of every page: public, Owner, offline and not-found (ADR 0029, 0030). One quiet
// row: the name plate (an exported image), the Wall and Map icons (phones only; CSS hides them on wide screens, where the
// home page shows both), and the menu. It reads only the public catalogue, so public
// pages ship no Owner text: the Owner's menu entries arrive as `ownerMenu` from the Owner layout.
import { LayoutGrid, Map as MapIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { IconLink } from '@/components/ui/icon-button';
import { messages } from '@/lib/i18n';
import { type Locale } from '@/lib/i18n/locales';
import { CurrentPath } from './current';
import { SiteMenu, type OwnerMenuSlots } from './site-menu';
import sign from '@/components/ui/sign.module.css';
import s from './site-header.module.css';
import { useUnsavedCapture } from './unsaved-capture';

type Props = {
  locale: Locale;
  /** The Owner's entries of the menu; only the Owner layout passes them. */
  ownerMenu?: OwnerMenuSlots;
  /** Off where there is no address to keep, as on the offline page. */
  languageSwitch?: boolean;
  /** Off where the address says nothing about the page shown, as on the offline page. */
  markCurrent?: boolean;
};

/* The name plate is an image exported from VectorCraft (public/brand/plate-<locale>.svg, sources in
   brand/), the blue, inset line and lettering outlined in one vector, so it needs no font. Each Site
   Language of a city needs its own export. */
function PlateImage({ locale }: { locale: Locale }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a fixed vector; next/image adds nothing
    <img
      className={sign.image}
      src={`/brand/plate-${locale}.svg`}
      alt=""
      width={130}
      height={70}
      draggable={false}
    />
  );
}

function Brand({ locale }: { locale: Locale }) {
  const held = useUnsavedCapture();
  const name = messages(locale).site.name;
  return held ? (
    <span className={`${s.brand} ${sign.plate}`} role="img" aria-label={name} data-held>
      <PlateImage locale={locale} />
    </span>
  ) : (
    <Link className={`${s.brand} ${sign.plate}`} href={`/${locale}`} aria-label={name}>
      <PlateImage locale={locale} />
    </Link>
  );
}

/** The home page shows the map by `?view=map` on a phone, and both together on wide screens. */
function Icons({
  locale,
  pathname,
  view,
}: {
  locale: Locale;
  pathname: string | null;
  view: string | null;
}) {
  const held = useUnsavedCapture();
  const t = messages(locale);
  const home = `/${locale}`;
  const onHome = pathname === home;
  const onMap = onHome && view === 'map';
  const icon = (key: 'wall' | 'map', current: boolean) => {
    const label = t.site.nav[key];
    const Icon = key === 'wall' ? LayoutGrid : MapIcon;
    const href = key === 'map' ? `${home}?view=map` : home;
    if (held)
      return (
        <span key={key} className={s.faded} role="img" aria-label={label}>
          <Icon size={22} aria-hidden strokeWidth={1.75} />
        </span>
      );
    return (
      <IconLink
        key={key}
        label={label}
        icon={Icon}
        href={href}
        // Filters stay with the wall: on the home page the view is only a parameter of the address.
        onClick={(e) => {
          if (!onHome || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          const next = new URLSearchParams(window.location.search);
          if (key === 'map') next.set('view', 'map');
          else next.delete('view');
          const q = next.toString();
          window.history.pushState(null, '', q ? `${home}?${q}` : home);
        }}
        aria-current={current ? 'page' : undefined}
      />
    );
  };
  return (
    <nav className={s.icons} aria-label={t.site.name}>
      {icon('wall', onHome && !onMap)}
      {icon('map', onMap)}
    </nav>
  );
}

function Header({
  locale,
  ownerMenu,
  languageSwitch = true,
  pathname,
  view,
}: Props & { pathname: string | null; view: string | null }) {
  return (
    <CurrentPath value={pathname}>
      <header className={s.header}>
        <Brand locale={locale} />
        <Icons locale={locale} pathname={pathname} view={view} />
        <SiteMenu locale={locale} ownerMenu={ownerMenu} languages={languageSwitch} />
      </header>
    </CurrentPath>
  );
}

function AtPath(props: Props) {
  return <Header {...props} pathname={usePathname()} view={useSearchParams().get('view')} />;
}

export function SiteHeader({ markCurrent = true, ...props }: Props) {
  const unmarked = <Header {...props} pathname={null} view={null} />;
  if (!markCurrent) return unmarked;
  // The address is not known while a page with parameters prerenders: the same entries, unmarked.
  return (
    <Suspense fallback={unmarked}>
      <AtPath {...props} />
    </Suspense>
  );
}
