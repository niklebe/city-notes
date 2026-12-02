// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Analysis (city-note-analysis)
// @feature Feedback Board (feedback-board)
// @feature Owner Interface Language (owner-interface-language)
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { toLocale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import { requireOwnerPage } from '@/lib/owner';

export async function generateMetadata({ params }: PageProps<'/[lang]/owner'>): Promise<Metadata> {
  return { title: ownerMessages(toLocale((await params).lang)).titles.home };
}

async function OwnerHome({ params }: Pick<PageProps<'/[lang]/owner'>, 'params'>) {
  const locale = await requireOwnerPage((await params).lang);
  const t = ownerMessages(locale).home;
  return (
    <div className="flow">
      <h1>{t.heading}</h1>
      <p>
        <Link href={`/${locale}/owner/capture`}>{t.capture}</Link> ·{' '}
        <Link href={`/${locale}/owner/review`}>{t.review}</Link> ·{' '}
        <Link href={`/${locale}/owner/feedback`}>{t.feedback}</Link>
      </p>
    </div>
  );
}

export default function OwnerPage({ params }: PageProps<'/[lang]/owner'>) {
  return (
    <main className="u-container" style={{ paddingBlock: 'var(--space-l)' }}>
      <Suspense fallback={null}>
        <OwnerHome params={params} />
      </Suspense>
    </main>
  );
}
