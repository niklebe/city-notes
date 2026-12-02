// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Analysis (city-note-analysis)
// The root env file holds what the compose services see, with compose network addresses. Tools
// that run on the developer's machine (end-to-end tests, paid scripts) read it through this.
import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

/** Compose service host -> the variable naming its published port, and compose's default. */
const PUBLISHED: Record<string, [string, string]> = {
  postgres: ['DEV_POSTGRES_PORT', '5432'],
  redis: ['DEV_REDIS_PORT', '6379'],
  s3: ['DEV_S3_PORT', '9000'],
  web: ['DEV_WEB_PORT', '3000'],
};

const SERVICE_URL =
  /^([a-z][a-z0-9+.-]*:\/\/(?:[^@/]*@)?)(postgres|redis|s3|web)(?::\d+)?(?=[/?#]|$)/;

/**
 * Parse the text of an env file for use on the host: URLs addressing a compose service point at
 * 127.0.0.1 and its published port. As in compose, a `DEV_*_PORT` in the shell wins over the file.
 */
export function toHostEnv(
  text: string,
  shell: Record<string, string | undefined> = process.env,
): Record<string, string> {
  const file = parseEnv(text) as Record<string, string>;
  return Object.fromEntries(
    Object.entries(file).map(([name, value]) => [
      name,
      value.replace(SERVICE_URL, (_, prefix: string, host: string) => {
        const [portName, fallback] = PUBLISHED[host]!;
        return `${prefix}127.0.0.1:${shell[portName] || file[portName] || fallback}`;
      }),
    ]),
  );
}

export function readHostEnv(path: string): Record<string, string> {
  return toHostEnv(readFileSync(path, 'utf8'));
}
