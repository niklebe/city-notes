// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Analysis (city-note-analysis)
// @feature Feedback Board (feedback-board)
import Link from 'next/link';
import { Suspense } from 'react';
import { requireOwnerPage } from '@/lib/owner';

export const metadata = { title: 'Owner · Rediculous Athens', robots: 'noindex' };

async function OwnerHome() {
  await requireOwnerPage();
  return (
    <div className="flow">
      <h1>Owner</h1>
      <p>
        <Link href="/owner/capture">Capture</Link> · <Link href="/owner/review">Review queue</Link>{' '}
        · <Link href="/owner/feedback">Feedback</Link>
      </p>
    </div>
  );
}

export default function OwnerPage() {
  return (
    <main className="u-container" style={{ paddingBlock: 'var(--space-l)' }}>
      <Suspense fallback={null}>
        <OwnerHome />
      </Suspense>
    </main>
  );
}
