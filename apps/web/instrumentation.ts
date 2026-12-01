// @feature Platform Infrastructure (platform-infrastructure)
// Runs once when a server instance starts: validate the environment so a misconfigured
// deploy crashes before serving instead of failing on the first request.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { serverEnv } = await import('./lib/env');
    serverEnv();
  }
}
