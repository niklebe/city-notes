'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature Platform Infrastructure (platform-infrastructure)
// Radix RadioGroup as a row of choices in the shared look.
import { RadioGroup as Radix } from 'radix-ui';
import ui from './ui.module.css';

export function RadioGroup({
  options,
  ...props
}: {
  name: string;
  defaultValue: string;
  'aria-label': string;
  options: { value: string; label: string }[];
}) {
  return (
    <Radix.Root {...props} className={ui.radioGroup}>
      {options.map((o) => (
        <Radix.Item key={o.value} value={o.value} className={ui.radio}>
          {o.label}
        </Radix.Item>
      ))}
    </Radix.Root>
  );
}
