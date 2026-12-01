// @feature Platform Infrastructure (platform-infrastructure)
// @feature Feedback Board (feedback-board)
// The Viewer's real IP. Cloudflare sets CF-Connecting-IP; it is trusted because the Cloudflare
// Tunnel is the only way into the origin (ADR 0001). Local development falls back.
export function clientIp(headers: Headers): string {
  return (
    headers.get('cf-connecting-ip') ??
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    headers.get('x-real-ip') ??
    'unknown'
  );
}
