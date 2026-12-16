// @feature Place Search (place-search)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Analysis (city-note-analysis)
// @feature Feedback Board (feedback-board)
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// Environment schemas. Each process validates its own set at startup and exits on the first
// missing or malformed variable, so a misconfigured deploy never becomes healthy.
import { z } from 'zod';
import { cityIds } from './city';

const url = z.url();
const secret = (min = 32) => z.string().min(min, `must be at least ${min} characters`);
const int = (def: number) => z.coerce.number().int().positive().default(def);
const prob = (def: number) => z.coerce.number().min(0).max(1).default(def);

/** Shared by web and worker. */
export const commonEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  /** The City Entry of cities.config.ts this deployment serves. Never assumed. */
  CITY: z
    .string({ error: `is required; known cities: ${cityIds().join(', ')}` })
    .refine((id) => cityIds().includes(id), {
      error: `unknown city; known cities: ${cityIds().join(', ')}`,
    }),
  DATABASE_URL: url,
  REDIS_URL: url,
  S3_ENDPOINT: url,
  S3_REGION: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
  S3_BUCKET_PHOTOS: z.string().min(3),
  /** Hetzner uses virtual-host addressing; the local gateway needs path-style. */
  S3_FORCE_PATH_STYLE: z.stringbool().default(false),
  /** Shared secret for the internal revalidation route (worker -> web), sent as a bearer token. */
  REVALIDATE_SECRET: secret().regex(
    /^[A-Za-z0-9._~+/-]+=*$/,
    'must be a bearer token: letters, digits and . _ ~ + / - (as from `openssl rand -base64 48`)',
  ),
});

export const webEnvSchema = commonEnvSchema.extend({
  /** Signs the Owner's session cookie (Better Auth). */
  BETTER_AUTH_SECRET: secret(),
  TURNSTILE_SECRET_KEY: z.string().min(1),
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1),
  /** Salt for hashing client IPs on the feedback board. */
  IP_HASH_SALT: secret(16),
  /** Cloudflare zone whose cache holds the photos; unset (local stacks) skips the edge purge. */
  CLOUDFLARE_ZONE_ID: z
    .string()
    .regex(/^[0-9a-f]{32}$/, 'must be a 32-character zone id')
    .optional(),
  /** API token with only the Cache Purge permission on that zone (ADR 0033). */
  CLOUDFLARE_PURGE_TOKEN: z.string().min(20).optional(),
  NEXT_PUBLIC_MAP_STYLE_LIGHT: url.default('https://styles.maptoolkit.org/light.json'),
  NEXT_PUBLIC_MAP_STYLE_DARK: url.default('https://styles.maptoolkit.org/dark.json'),
  /** Photon-compatible place search the Owner's browser calls; empty turns the search off. */
  PLACE_SEARCH_URL: z.union([z.literal(''), url]).default('https://photon.komoot.io'),
  /** Public origin: the only one sign-in accepts, and the base of social preview URLs. */
  SITE_URL: url.default('http://localhost:3000'),
});

export const workerEnvSchema = commonEnvSchema.extend({
  ANTHROPIC_API_KEY: z.string().min(1),
  JEV_API_KEY: z.string().min(1),
  /** Full Jev endpoint: the thejevai.com gateway (model `typesafe/jev-1.14`) or TypeSafe direct
   *  (`https://api.typesafe.ai/v1/systemone`, model `jev-1.14.0`). */
  JEV_BASE_URL: url.default('https://thejevai.com/v1/systemone'),
  L1_MODEL: z.string().default('typesafe/jev-1.14'),
  L1_FALLBACK_MODEL: z.string().default('claude-haiku-5-5'),
  L2_MODEL: z.string().default('claude-sonnet-5-5'),
  L1_HIGH_CONFIDENCE: prob(0.85),
  L1_LOW_CONFIDENCE: prob(0.6),
  L2_DAILY_CAP: int(200),
  WORKER_CONCURRENCY: int(2),
  /** The Nominatim server that looks up street addresses; the public one by default, whose usage
   *  policy applies (docs/operations.md). */
  GEOCODER_URL: url.default('https://nominatim.openstreetmap.org'),
  /** Identifies the application to that server. No personal contact details. */
  GEOCODER_USER_AGENT: z.string().min(1).default('city-notes/1.0'),
  /** Base URL the worker uses to reach web's internal revalidation route. */
  WEB_INTERNAL_URL: url,
  HEALTH_PORT: int(8081),
});

export type CommonEnv = z.infer<typeof commonEnvSchema>;
export type WebEnv = z.infer<typeof webEnvSchema>;
export type WorkerEnv = z.infer<typeof workerEnvSchema>;

export class EnvError extends Error {
  override name = 'EnvError';
}

/** Validate `source` against `schema`; throws EnvError listing every problem. */
export function parseEnv<S extends z.ZodType>(
  schema: S,
  source: Record<string, string | undefined> = process.env,
): z.infer<S> {
  // Treat empty strings as missing so `FOO=` in a .env file fails fast too.
  const cleaned = Object.fromEntries(Object.entries(source).filter(([, v]) => v !== ''));
  const result = schema.safeParse(cleaned);
  if (!result.success) {
    const lines = result.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`);
    throw new EnvError(`Invalid environment:\n${lines.join('\n')}`);
  }
  return result.data;
}
