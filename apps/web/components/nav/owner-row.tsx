'use client';
// @feature Site Navigation (site-navigation)
// @feature Owner Dashboard (owner-dashboard)
// @feature Owner Interface Language (owner-interface-language)
// The Owner screens' second row, below the header, on every one but sign-in. It carries only link
// names: the pages themselves ask for the session.
import { createAuthClient } from 'better-auth/client';
import Link from 'next/link';
import { usePathname, useSelectedLayoutSegment } from 'next/navigation';
import { Suspense, useState } from 'react';
import type { Locale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import { isCurrent } from './current';
import ui from '@/components/ui/ui.module.css';
import s from './owner-row.module.css';
import { useUnsavedCapture } from './unsaved-capture';

const authClient = createAuthClient();

function Row({ locale, pathname }: { locale: Locale; pathname: string | null }) {
  const t = ownerMessages(locale).nav;
  const held = useUnsavedCapture();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const base = `/${locale}/owner`;

  const signOut = async () => {
    setPending(true);
    setFailed(false);
    const { error } = await authClient.signOut().catch(() => ({ error: true }));
    if (error) {
      setPending(false);
      setFailed(true);
      return;
    }
    // A full load, so nothing rendered for the Owner is reused.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- see above
    window.location.assign(`/${locale}`);
  };

  const entries = [
    { href: base, text: t.dashboard, exact: true },
    { href: `${base}/capture`, text: t.capture },
    { href: `${base}/review`, text: t.review },
    { href: `${base}/feedback`, text: t.moderation },
  ];

  return (
    <nav className={s.row} aria-label={t.label}>
      <ul className={s.entries}>
        {entries.map((e) => (
          <li key={e.href}>
            {held ? (
              <span className={s.entry} aria-disabled="true">
                {e.text}
              </span>
            ) : (
              <Link
                className={s.entry}
                href={e.href}
                prefetch={false}
                aria-current={pathname && isCurrent(pathname, e.href, e.exact) ? 'page' : undefined}
              >
                {e.text}
              </Link>
            )}
          </li>
        ))}
        <li>
          <button type="button" className={ui.button} disabled={held || pending} onClick={signOut}>
            {t.signOut}
          </button>
        </li>
      </ul>
      {held && <p className={s.hint}>{t.unavailable}</p>}
      {failed && (
        <p role="alert" className={s.error}>
          {t.signOutFailed}
        </p>
      )}
    </nav>
  );
}

function AtPath({ locale }: { locale: Locale }) {
  const segment = useSelectedLayoutSegment();
  const pathname = usePathname();
  return segment === 'sign-in' ? null : <Row locale={locale} pathname={pathname} />;
}

export function OwnerRow({ locale }: { locale: Locale }) {
  // Only pages with parameters suspend here, and sign-in is not one.
  return (
    <Suspense fallback={<Row locale={locale} pathname={null} />}>
      <AtPath locale={locale} />
    </Suspense>
  );
}
