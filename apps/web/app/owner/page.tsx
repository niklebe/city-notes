// @feature Platform Infrastructure (platform-infrastructure)
import { Suspense } from 'react';
import { requireOwnerPage } from '@/lib/owner';

export const metadata = { title: 'Owner · Rediculous Athens', robots: 'noindex' };

async function OwnerHome() {
  await requireOwnerPage();
  return (
    <div className="flow">
      <h1>Owner</h1>
      <p>Signed in. Capture and the review queue arrive with the next tasks.</p>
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
