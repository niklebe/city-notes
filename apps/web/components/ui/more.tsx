'use client';
// @feature Owner Dashboard (owner-dashboard)
// @feature Public Visual Design (public-visual-design)
// A short head and the rest behind a "See more" button (Radix Collapsible; the button announces
// whether it is expanded). The rest stays in the page while closed (hidden), so form fields in it
// are still submitted (`display: none` keeps them in the form).
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Collapsible } from 'radix-ui';
import type { ReactNode } from 'react';
import s from './more.module.css';

export function More({
  head,
  rest,
  more,
  less,
  as: Tag = 'div',
  className,
}: {
  as?: 'div' | 'dl';
  className?: string;
  head: ReactNode;
  rest: ReactNode;
  more: string;
  less: string;
}) {
  return (
    <Collapsible.Root>
      <Tag className={className}>
        {head}
        <Collapsible.Content forceMount className={s.content}>
          {rest}
        </Collapsible.Content>
      </Tag>
      <Collapsible.Trigger className={s.trigger}>
        <span className={s.closed}>{more}</span>
        <span className={s.open}>{less}</span>
        <ChevronDown className={s.closed} size={18} aria-hidden strokeWidth={1.75} />
        <ChevronUp className={s.open} size={18} aria-hidden strokeWidth={1.75} />
      </Collapsible.Trigger>
    </Collapsible.Root>
  );
}
