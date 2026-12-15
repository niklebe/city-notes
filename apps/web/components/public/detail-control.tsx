'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Public Visual Design (public-visual-design)
// The way out of City Note details, in their header line, as an icon button: a link to the wall on
// the full page, a back button in the panel, a close button in the modal.
import { ArrowLeft, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Dialog } from 'radix-ui';
import { IconButton, IconLink } from '@/components/ui/icon-button';
import { messages, type Locale } from '@/lib/i18n';
import { useDetailFrame } from './detail-context';

export function DetailControl({ locale }: { locale: Locale }) {
  const frame = useDetailFrame();
  const router = useRouter();
  const t = messages(locale).note;
  if (frame === 'modal')
    return (
      <Dialog.Close asChild>
        <IconButton label={t.close} icon={X} />
      </Dialog.Close>
    );
  if (frame === 'panel')
    return <IconButton label={t.back} icon={ArrowLeft} onClick={() => router.back()} />;
  return <IconLink label={t.back} icon={ArrowLeft} href={`/${locale}`} />;
}
