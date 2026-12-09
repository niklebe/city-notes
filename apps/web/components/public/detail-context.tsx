'use client';
// @feature Map And List Browsing (browse-map-and-list)
// City Note details on the home page (ADR 0023): which frame shows them, and where in the wall's
// column the route slot's panel goes.
import { createContext, useContext, useState, type ReactNode } from 'react';

export type Frame = 'page' | 'panel' | 'modal';

export const FrameContext = createContext<Frame>('page');
export const useDetailFrame = () => useContext(FrameContext);

type PanelTarget = { target: HTMLElement | null; setTarget: (el: HTMLElement | null) => void };

const TargetContext = createContext<PanelTarget>({ target: null, setTarget: () => {} });
export const usePanelTarget = () => useContext(TargetContext);

/**
 * The slot is rendered here, where the layout receives it: rendered inside `BrowseView`, the home
 * page's response never finished streaming. The wide panel portals from here into the wall's column.
 */
export function DetailSlot({ detail, children }: { detail: ReactNode; children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  return (
    <TargetContext value={{ target, setTarget }}>
      {children}
      {detail}
    </TargetContext>
  );
}

/** Same breakpoint as `.browse` in browse.module.css. */
export const WIDE = '(min-width: 60rem)';

const NOTE_PATH = /^\/[^/]+\/notes\/([^/]+)\/?$/;

/** The City Note whose address this is, if any: on the home page, the one whose details are open. */
export const noteIdIn = (pathname: string) => NOTE_PATH.exec(pathname)?.[1];
