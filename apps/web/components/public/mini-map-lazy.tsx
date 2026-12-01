'use client';
// @feature Map And List Browsing (browse-map-and-list)
// Client-only loader for the mini map (MapLibre needs the browser), so the detail page's
// server component can render it.
import dynamic from 'next/dynamic';

export const MiniMapLazy = dynamic(() => import('./mini-map'), { ssr: false });
