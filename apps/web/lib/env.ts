// @feature Platform Infrastructure (platform-infrastructure)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
import 'server-only';
import { parseEnv, webEnvSchema, type WebEnv } from '@city-notes/core/env';

let cached: WebEnv | undefined;

/** The validated web environment. Throws on first use if anything is missing. */
export function serverEnv(): WebEnv {
  cached ??= parseEnv(webEnvSchema);
  return cached;
}
