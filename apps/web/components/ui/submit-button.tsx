'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature Platform Infrastructure (platform-infrastructure)
// Submit for forms with Radix fields: their values are only in the form once hydrated.
import type { ComponentProps } from 'react';
import { useHydrated } from './use-hydrated';
import ui from './ui.module.css';

export function SubmitButton({
  primary,
  ...props
}: ComponentProps<'button'> & { primary?: boolean }) {
  const hydrated = useHydrated();
  return (
    <button
      {...props}
      type="submit"
      className={primary ? ui.primary : ui.button}
      disabled={!hydrated || props.disabled}
    />
  );
}
