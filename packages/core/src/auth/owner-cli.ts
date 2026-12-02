// @feature Platform Infrastructure (platform-infrastructure)
// The operator command, bundled to dist/owner.js next to the migrator:
//   OWNER_EMAIL=… OWNER_PASSWORD=… node owner.js [--if-changed]
// Creates the Owner account or changes its credentials, which ends every session. The local stack
// runs it with --if-changed on every start, so unchanged credentials keep browsers signed in.
import { createDb } from '../db';
import { OwnerAccountError, setOwnerAccount } from './owner-account';

const { DATABASE_URL, OWNER_EMAIL, OWNER_PASSWORD } = process.env;

async function main() {
  if (!DATABASE_URL) throw new OwnerAccountError('DATABASE_URL is not set');
  const { db, pool } = createDb(DATABASE_URL, { max: 1 });
  try {
    const result = await setOwnerAccount(
      db,
      { email: OWNER_EMAIL ?? '', password: OWNER_PASSWORD ?? '' },
      { ifChanged: process.argv.includes('--if-changed') },
    );
    console.log(`owner: ${result}`);
  } finally {
    await pool.end();
  }
}

main().catch((err: unknown) => {
  console.error('owner: failed:', err instanceof OwnerAccountError ? err.message : err);
  process.exit(1);
});
