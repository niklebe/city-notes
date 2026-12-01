// @feature Platform Infrastructure (platform-infrastructure)
// Integration-test helper: a Redis container configured like production (AOF, noeviction).
import { GenericContainer, Wait } from 'testcontainers';
import { Redis } from 'ioredis';

export async function startRedis() {
  const container = await new GenericContainer('redis:7.4-alpine')
    .withCommand(['redis-server', '--appendonly', 'yes', '--maxmemory-policy', 'noeviction'])
    .withExposedPorts(6379)
    .withWaitStrategy(Wait.forLogMessage('Ready to accept connections'))
    .start();
  const url = `redis://${container.getHost()}:${container.getMappedPort(6379)}`;
  const redis = new Redis(url, { maxRetriesPerRequest: null });
  return {
    container,
    url,
    redis,
    async stop() {
      redis.disconnect();
      await container.stop();
    },
  };
}
