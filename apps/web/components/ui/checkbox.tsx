'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Places (city-note-places)
// Radix Checkbox in the shared look: the whole labelled surface is the checkbox.
import { Checkbox as Radix } from 'radix-ui';
import type { ComponentProps } from 'react';
import ui from './ui.module.css';

export function Checkbox({ children, ...props }: ComponentProps<typeof Radix.Root>) {
  return (
    <Radix.Root {...props} className={ui.checkbox}>
      <span className={ui.mark} aria-hidden>
        <Radix.Indicator>✓</Radix.Indicator>
      </span>
      {children}
    </Radix.Root>
  );
}
