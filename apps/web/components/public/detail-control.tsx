'use client';
// @feature Map And List Browsing (browse-map-and-list)
// The way out of City Note details, in their header line: a link to the wall on the full page, a
// back button in the panel, a close button in the modal.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Dialog } from 'radix-ui';
import { messages, type Locale } from '@/lib/i18n';
import { useDetailFrame } from './detail-context';
import ui from '@/components/ui/ui.module.css';
import s from './note.module.css';

export function DetailControl({ locale }: { locale: Locale }) {
  const frame = useDetailFrame();
  const router = useRouter();
  const t = messages(locale).note;
  if (frame === 'modal')
    return (
      <Dialog.Close className={`${ui.button} ${s.close}`} aria-label={t.close}>
        ×
      </Dialog.Close>
    );
  if (frame === 'panel')
    return (
      <button type="button" className={ui.button} onClick={() => router.back()}>
        ← {t.back}
      </button>
    );
  return (
    <Link className={ui.button} href={`/${locale}`}>
      ← {t.back}
    </Link>
  );
}
