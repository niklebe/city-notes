// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Configuration (city-configuration)
// Runs once when a server instance starts: validate the environment so a misconfigured
// deploy crashes before serving instead of failing on the first request.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { assertBuiltFor } = await import('./lib/city-check');
    assertBuiltFor(process.env.BUILT_CITY, process.env.CITY);
    const { serverEnv } = await import('./lib/env');
    serverEnv();
  }
}
