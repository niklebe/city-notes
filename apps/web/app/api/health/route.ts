// @feature Platform Infrastructure (platform-infrastructure)
import { connection } from 'next/server';
import { privateNoStore } from '@/lib/cache-headers';
import { checkHealth } from '@city-notes/core/health';
import { database } from '@/lib/db';
import { redis } from '@/lib/redis';

export async function GET() {
  await connection();
  const report = await checkHealth({ redis: redis(), pool: database().pool });
  return Response.json(report, {
    status: report.ok ? 200 : 503,
    headers: privateNoStore(),
  });
}
