'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature Platform Infrastructure (platform-infrastructure)
// Radix Select in the shared look. Radix items cannot have an empty value, so a "none" choice
// (`emptyLabel`) is held under a stand-in and submitted as an empty string.
import { Select as Radix } from 'radix-ui';
import { useState } from 'react';
import ui from './ui.module.css';

const NONE = '__none__';

type Option = { value: string; label: string };

type Props = {
  options: Option[];
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  emptyLabel?: string;
  placeholder?: string;
  required?: boolean;
  className?: string;
  'aria-label'?: string;
};

export function Select(props: Props) {
  const { id, name, value, onValueChange, emptyLabel, required, className } = props;
  const [inner, setInner] = useState(props.defaultValue ?? '');
  const current = value ?? inner;
  const clearable = emptyLabel !== undefined;
  const items = clearable ? [{ value: NONE, label: emptyLabel }, ...props.options] : props.options;
  const selected = clearable ? current || NONE : current;
  return (
    <>
      <Radix.Root
        value={selected}
        // With a stand-in the hidden input below carries the value instead.
        name={clearable ? undefined : name}
        required={required}
        onValueChange={(v) => {
          const next = v === NONE ? '' : v;
          setInner(next);
          onValueChange?.(next);
        }}
      >
        <Radix.Trigger
          id={id}
          className={className ? `${ui.select} ${className}` : ui.select}
          aria-label={props['aria-label']}
        >
          <span className={ui.value}>
            <Radix.Value placeholder={props.placeholder}>
              {items.find((o) => o.value === selected)?.label}
            </Radix.Value>
          </span>
          <Radix.Icon>▾</Radix.Icon>
        </Radix.Trigger>
        <Radix.Portal>
          <Radix.Content className={ui.menu} position="popper" sideOffset={4}>
            <Radix.Viewport>
              {items.map((o) => (
                <Radix.Item key={o.value} value={o.value} className={ui.item}>
                  <Radix.ItemText>{o.label}</Radix.ItemText>
                  <Radix.ItemIndicator aria-hidden>✓</Radix.ItemIndicator>
                </Radix.Item>
              ))}
            </Radix.Viewport>
          </Radix.Content>
        </Radix.Portal>
      </Radix.Root>
      {clearable && name && <input type="hidden" name={name} value={current} />}
    </>
  );
}
