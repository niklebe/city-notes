// @feature City Note Capture (city-note-capture)
// @feature Place Search (place-search)
// @feature Owner Interface Language (owner-interface-language)
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CaptureScreen } from '@/components/capture/capture-screen';
import { serverEnv } from '@/lib/env';
import { toLocale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import { requireOwnerPage } from '@/lib/owner';

type Props = PageProps<'/[lang]/owner/capture'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: ownerMessages(toLocale((await params).lang)).titles.capture };
}

async function GuardedCapture({ params }: Pick<Props, 'params'>) {
  const locale = await requireOwnerPage((await params).lang);
  const env = serverEnv();
  return (
    <CaptureScreen
      locale={locale}
      mapStyleUrl={env.NEXT_PUBLIC_MAP_STYLE_LIGHT}
      placeSearchUrl={env.PLACE_SEARCH_URL}
    />
  );
}

export default function CapturePage({ params }: Props) {
  return (
    <main className="u-container">
      <Suspense fallback={null}>
        <GuardedCapture params={params} />
      </Suspense>
    </main>
  );
}
