'use client';
// @feature Site Navigation (site-navigation)
// @feature Owner Interface Language (owner-interface-language)
// @feature Feedback Board (feedback-board)
// The header's menu (ADR 0029): what is not central. A Radix Dropdown Menu anchored to its button,
// not modal, so the page is not dimmed. Owner screens put their entries first and Sign out last;
// both arrive from the Owner layout as `ownerMenu`, so public pages carry no Owner text.
import { Lightbulb, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { DropdownMenu } from 'radix-ui';
import { useState, type ReactNode } from 'react';
import { LocaleItems } from '@/components/public/locale-switch';
import { IconButton } from '@/components/ui/icon-button';
import { messages } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/locales';
import { useUnsavedCapture } from './unsaved-capture';
import s from './site-menu.module.css';

export type OwnerMenuSlots = { entries: ReactNode; end: ReactNode };

type Props = { locale: Locale; ownerMenu?: OwnerMenuSlots; languages?: boolean };

export function SiteMenu({ locale, ownerMenu, languages = true }: Props) {
  const [open, setOpen] = useState(false);
  const held = useUnsavedCapture();
  const t = messages(locale);
  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenu.Trigger asChild>
        <IconButton
          label={open ? t.site.menu.close : t.site.menu.open}
          icon={open ? X : Menu}
          size={24}
          noTip={open}
        />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className={s.menu} align="end" sideOffset={4} collisionPadding={8}>
          {ownerMenu?.entries}
          <DropdownMenu.Item asChild disabled={held}>
            <Link
              className={s.entry}
              href={`/${locale}/feedback`}
              aria-disabled={held || undefined}
              onClick={(e) => held && e.preventDefault()}
            >
              <Lightbulb size={20} aria-hidden strokeWidth={1.75} />
              {t.site.nav.feedback}
            </Link>
          </DropdownMenu.Item>
          {languages && (
            <>
              <DropdownMenu.Separator className={s.separator} />
              <LocaleItems locale={locale} held={held} />
            </>
          )}
          {ownerMenu?.end}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
