'use client';
// @feature Map And List Browsing (browse-map-and-list)
// The mini map of City Note details. Left out of the wide panel: the real map is beside it, and a
// second WebGL context would be wasted. Loaded only in the browser (MapLibre needs it).
import dynamic from 'next/dynamic';
import type { ComponentProps } from 'react';
import { useDetailFrame } from './detail-context';

const MiniMap = dynamic(() => import('./mini-map'), { ssr: false });

export function NoteMiniMap({
  className,
  ...props
}: ComponentProps<typeof MiniMap> & { className?: string }) {
  if (useDetailFrame() === 'panel') return null;
  return (
    <div className={className}>
      <MiniMap {...props} />
    </div>
  );
}
