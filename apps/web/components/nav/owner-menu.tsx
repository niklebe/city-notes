'use client';
// @feature Site Navigation (site-navigation)
// @feature Owner Dashboard (owner-dashboard)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Note Reports (city-note-reports)
// The Owner's entries of the header's menu (the old Owner row): they carry only link names, the pages
// themselves ask for the session. Both parts are empty on sign-in, and unavailable with a hint while
// a capture holds an unsaved photo.
import { createAuthClient } from 'better-auth/client';
import {
  ClipboardCheck,
  Flag,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  SquarePlus,
} from 'lucide-react';
import Link from 'next/link';
import { DropdownMenu } from 'radix-ui';
import { useState } from 'react';
import type { Locale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import { isCurrent, useCurrentPath } from './current';
import s from './site-menu.module.css';
import { useUnsavedCapture } from './unsaved-capture';

const authClient = createAuthClient();

const onSignIn = (pathname: string | null) => Boolean(pathname?.endsWith('/owner/sign-in'));

export function OwnerEntries({ locale }: { locale: Locale }) {
  const t = ownerMessages(locale).nav;
  const held = useUnsavedCapture();
  const pathname = useCurrentPath();
  if (onSignIn(pathname)) return null;
  const base = `/${locale}/owner`;
  const entries = [
    { href: base, text: t.dashboard, Icon: LayoutDashboard, exact: true },
    { href: `${base}/capture`, text: t.capture, Icon: SquarePlus },
    { href: `${base}/review`, text: t.review, Icon: ClipboardCheck },
    { href: `${base}/feedback`, text: t.moderation, Icon: MessageSquare },
    { href: `${base}/reports`, text: t.reports, Icon: Flag },
  ];
  return (
    <>
      {entries.map(({ href, text, Icon, exact }) => (
        <DropdownMenu.Item key={href} asChild disabled={held}>
          <Link
            className={s.entry}
            href={href}
            prefetch={false}
            aria-disabled={held || undefined}
            aria-current={pathname && isCurrent(pathname, href, exact) ? 'page' : undefined}
            onClick={(e) => held && e.preventDefault()}
          >
            <Icon size={20} aria-hidden strokeWidth={1.75} />
            {text}
          </Link>
        </DropdownMenu.Item>
      ))}
      {held && (
        <p className={s.hint} role="status">
          {t.unavailable}
        </p>
      )}
      <DropdownMenu.Separator className={s.separator} />
    </>
  );
}

export function OwnerEnd({ locale }: { locale: Locale }) {
  const t = ownerMessages(locale).nav;
  const held = useUnsavedCapture();
  const pathname = useCurrentPath();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  if (onSignIn(pathname)) return null;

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

  return (
    <>
      <DropdownMenu.Separator className={s.separator} />
      <DropdownMenu.Item
        className={s.entry}
        disabled={held || pending}
        // The menu stays open, so a failure is read where it happened.
        onSelect={(e) => {
          e.preventDefault();
          void signOut();
        }}
      >
        <LogOut size={20} aria-hidden strokeWidth={1.75} />
        {t.signOut}
      </DropdownMenu.Item>
      {failed && (
        <p role="alert" className={s.error}>
          {t.signOutFailed}
        </p>
      )}
    </>
  );
}
