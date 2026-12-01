// @feature Platform Infrastructure (platform-infrastructure)
import { connection } from 'next/server';
import { checkHealth } from '@ra/core/health';
import { database } from '@/lib/db';
import { redis } from '@/lib/redis';

export async function GET() {
  await connection();
  const report = await checkHealth({ redis: redis(), pool: database().pool });
  return Response.json(report, {
    status: report.ok ? 200 : 503,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
