'use client';
// @feature Map And List Browsing (browse-map-and-list)
// Frames City Note details over the home page (ADR 0023): a panel in the wall's column on wide
// screens, a full-screen dialog on phones. Closing is the browser's Back, which also restores the
// wall: the details only ever open by navigating from it.
import { usePathname, useRouter } from 'next/navigation';
import { Dialog } from 'radix-ui';
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { messages, type Locale } from '@/lib/i18n';
import { FrameContext, noteIdIn, usePanelTarget, WIDE } from './detail-context';
import { useMediaQuery } from './use-prefers-dark';
import s from './note.module.css';

type Props = { locale: Locale; id: string; title: string; children: ReactNode };

export function DetailFrame(props: Props) {
  const wide = useMediaQuery(WIDE);
  const { target } = usePanelTarget();
  const open = noteIdIn(usePathname()) === props.id;
  // Next keeps a left route's slot alive but hidden, which does not hide what is portalled out of
  // it: show the frame only while the address is this City Note's.
  if (!open) return null;
  if (!wide) return <Modal {...props} />;
  return target && createPortal(<Panel {...props} />, target);
}

const focusHeading = (el: HTMLElement | null) =>
  el?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });

function Panel({ locale, id, title, children }: Props) {
  const router = useRouter();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => focusHeading(ref.current), [id]);
  useEffect(() => {
    // The filter sheet handles its own Escape first and marks the event.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) router.back();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [router]);

  return (
    <FrameContext value="panel">
      <section ref={ref} aria-label={title} data-testid="detail-panel">
        <button type="button" className={s.back} onClick={() => router.back()}>
          ← {messages(locale).note.back}
        </button>
        {children}
      </section>
    </FrameContext>
  );
}

function Modal({ locale, title, children }: Props) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  return (
    <FrameContext value="modal">
      <Dialog.Root open onOpenChange={(open) => !open && router.back()}>
        <Dialog.Portal>
          <Dialog.Content
            ref={ref}
            className={s.modal}
            aria-describedby={undefined}
            data-testid="detail-modal"
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              focusHeading(ref.current);
            }}
          >
            <Dialog.Title className="visually-hidden">{title}</Dialog.Title>
            <Dialog.Close className={s.modalClose} aria-label={messages(locale).note.close}>
              ×
            </Dialog.Close>
            {children}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </FrameContext>
  );
}
