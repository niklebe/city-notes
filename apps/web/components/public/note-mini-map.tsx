'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Public Visual Design (public-visual-design)
// The mini map of City Note details, with two icon buttons beside it: Open in Google Maps, and Full
// screen, which opens the same map in a dialog. The buttons sit next to the map in the DOM, not
// inside it ("The mini-map is not a control"). Left out of the wide panel: the real map is beside
// it, and a second WebGL context would be wasted. Loaded only in the browser (MapLibre needs it).
import { ExternalLink, Maximize2, X } from 'lucide-react';
import dynamic from 'next/dynamic';
import { Dialog } from 'radix-ui';
import type { ComponentProps } from 'react';
import { IconButton, IconLink } from '@/components/ui/icon-button';
import { useDetailFrame } from './detail-context';
import s from './note.module.css';

const MiniMap = dynamic(() => import('./mini-map'), { ssr: false });

type Props = ComponentProps<typeof MiniMap> & {
  className?: string;
  mapsUrl: string;
  labels: { openInMaps: string; fullScreen: string; close: string };
};

export function NoteMiniMap({ className, mapsUrl, labels, ...props }: Props) {
  if (useDetailFrame() === 'panel') return null;
  return (
    <div className={className}>
      <MiniMap {...props} />
      <div className={s.mapActions}>
        <IconLink
          label={labels.openInMaps}
          icon={ExternalLink}
          className={s.raised}
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
        />
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <IconButton label={labels.fullScreen} icon={Maximize2} className={s.raised} />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Content className={s.fullMap} aria-describedby={undefined}>
              <Dialog.Title className="visually-hidden">{labels.fullScreen}</Dialog.Title>
              <MiniMap {...props} />
              <div className={s.mapActions}>
                <Dialog.Close asChild>
                  <IconButton label={labels.close} icon={X} className={s.raised} />
                </Dialog.Close>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </div>
  );
}
