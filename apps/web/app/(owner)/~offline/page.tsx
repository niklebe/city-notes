// @feature City Note Capture (city-note-capture)
export const metadata = { title: 'Offline · Rediculous Athens' };

export default function Offline() {
  return (
    <main className="u-container flow" style={{ paddingBlock: 'var(--space-xl)' }}>
      <h1>You are offline</h1>
      <p>
        Captures you already saved are waiting in the outbox and upload when the connection is back.
      </p>
    </main>
  );
}
