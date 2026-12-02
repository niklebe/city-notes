// @feature City Note Capture (city-note-capture)
// @feature Owner Interface Language (owner-interface-language)
import { OfflineNotice } from '@/components/pwa/offline-notice';

export default function Offline() {
  return (
    <main className="u-container flow" style={{ paddingBlock: 'var(--space-xl)' }}>
      <OfflineNotice />
    </main>
  );
}
