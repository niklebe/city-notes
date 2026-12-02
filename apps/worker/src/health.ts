// @feature Platform Infrastructure (platform-infrastructure)
// The worker has no public port; this small HTTP server exists only for Coolify's health check.
import { createServer, type Server } from 'node:http';
import { checkHealth } from '@city-notes/core/health';
import type { Redis } from 'ioredis';
import type pg from 'pg';

export function startHealthServer(port: number, deps: { redis: Redis; pool: pg.Pool }): Server {
  const server = createServer(async (req, res) => {
    if (req.url !== '/health') {
      res.writeHead(404).end();
      return;
    }
    const report = await checkHealth(deps);
    res.writeHead(report.ok ? 200 : 503, { 'content-type': 'application/json' });
    res.end(JSON.stringify(report));
  });
  return server.listen(port);
}
