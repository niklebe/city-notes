'use client';
// @feature City Note Capture (city-note-capture)
import { SerwistProvider } from '@serwist/turbopack/react';
import type { ReactNode } from 'react';

// No reload on reconnect: it would throw away a capture in progress (the outbox handles uploads).
export function PwaProvider({ children }: { children: ReactNode }) {
  return (
    <SerwistProvider swUrl="/serwist/sw.js" reloadOnOnline={false} cacheOnNavigation={false}>
      {children}
    </SerwistProvider>
  );
}
