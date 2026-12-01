// @feature City Note Capture (city-note-capture)
import { Suspense } from 'react';
import { CaptureScreen } from '@/components/capture/capture-screen';
import { serverEnv } from '@/lib/env';
import { requireOwnerPage } from '@/lib/owner';

export const metadata = { title: 'Capture · Rediculous Athens', robots: 'noindex' };

async function GuardedCapture() {
  await requireOwnerPage();
  return <CaptureScreen mapStyleUrl={serverEnv().NEXT_PUBLIC_MAP_STYLE_LIGHT} />;
}

export default function CapturePage() {
  return (
    <main className="u-container">
      <Suspense fallback={null}>
        <GuardedCapture />
      </Suspense>
    </main>
  );
}
