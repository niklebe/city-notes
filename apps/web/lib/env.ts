// @feature Platform Infrastructure (platform-infrastructure)
import 'server-only';
import { parseEnv, webEnvSchema, type WebEnv } from '@ra/core/env';

let cached: WebEnv | undefined;

/** The validated web environment. Throws on first use if anything is missing. */
export function serverEnv(): WebEnv {
  cached ??= parseEnv(webEnvSchema);
  return cached;
}
