'use client';
// @feature Site Navigation (site-navigation)
// @feature Public Visual Design (public-visual-design)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature Owner Dashboard (owner-dashboard)
// Icon-only controls (ADR 0029): a Lucide glyph in a 44 px target, named by `aria-label` and shown
// as a Radix tooltip on hover and keyboard focus. `Tip` wraps any other control the same way.
// `TagTip` explains a value tag, chip or badge on hover ("Origin: Neglect").
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { Slot, Tooltip } from 'radix-ui';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import s from './icon-button.module.css';

export function Tip({
  label,
  hidden,
  children,
}: {
  label: string;
  /** Held back while something else (an open menu) covers the same spot. */
  hidden?: boolean;
  children: ReactNode;
}) {
  return (
    <Tooltip.Provider delayDuration={400} skipDelayDuration={200}>
      <Tooltip.Root {...(hidden ? { open: false } : {})}>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content className={s.tip} sideOffset={6} collisionPadding={8}>
            {label}
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}

/** Passes the trigger's props to the tag, except the description Radix adds while open. */
const Undescribed = forwardRef<HTMLElement, ComponentPropsWithoutRef<typeof Slot.Root>>(
  function Undescribed(props, ref) {
    return <Slot.Root ref={ref} {...props} aria-describedby={undefined} />;
  },
);

/**
 * A hover tooltip on a value tag that stays out of the tab order. The tag already carries its kind
 * for assistive technology (a visually hidden "Kind: " prefix), so the tooltip is pointer-only and
 * hidden from it: nothing is announced twice.
 */
export function TagTip({
  kind,
  value,
  children,
}: {
  /** What the value is, such as "Origin"; left out where the value says it all. */
  kind?: string;
  value: string;
  /** One element that can hold a ref, such as a `li` or `span`. */
  children: ReactNode;
}) {
  return (
    <Tooltip.Provider delayDuration={400} skipDelayDuration={200}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <Undescribed>{children}</Undescribed>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content className={s.tip} sideOffset={6} collisionPadding={8} aria-hidden>
            {kind ? `${kind}: ${value}` : value}
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}

type Common = {
  label: string;
  icon: LucideIcon;
  size?: number;
  className?: string;
  /** A small count on the corner, as of the active filters. */
  badge?: number;
  /** No tooltip for now. */
  noTip?: boolean;
};

export const IconButton = forwardRef<
  HTMLButtonElement,
  Common & Omit<ComponentPropsWithoutRef<'button'>, 'aria-label' | 'children'>
>(function IconButton(
  { label, icon: Icon, size = 22, className, badge, noTip, type = 'button', ...rest },
  ref,
) {
  return (
    <Tip label={label} hidden={noTip}>
      <button
        ref={ref}
        type={type}
        aria-label={label}
        className={`${s.icon} ${className ?? ''}`}
        {...rest}
      >
        <Icon size={size} aria-hidden strokeWidth={1.75} />
        {badge ? <span className={s.badge}>{badge}</span> : null}
      </button>
    </Tip>
  );
});

export const IconLink = forwardRef<
  HTMLAnchorElement,
  Common & Omit<ComponentPropsWithoutRef<typeof Link>, 'aria-label' | 'children'>
>(function IconLink({ label, icon: Icon, size = 22, className, ...rest }, ref) {
  return (
    <Tip label={label}>
      <Link ref={ref} aria-label={label} className={`${s.icon} ${className ?? ''}`} {...rest}>
        <Icon size={size} aria-hidden strokeWidth={1.75} />
      </Link>
    </Tip>
  );
});
