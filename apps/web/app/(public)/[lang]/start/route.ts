// @feature Owner Dashboard (owner-dashboard)
// @feature City Note Capture (city-note-capture)
// @feature Owner Interface Language (owner-interface-language)
// Where the installed app starts: the dashboard for the Owner, the wall for everyone else, so a
// Viewer who installs the app never lands on sign-in. `proxy.ts` adds the locale to `/start`.
import { privateNoStore } from '@/lib/cache-headers';
import { toLocale } from '@/lib/i18n/locales';
import { isOwner } from '@/lib/owner';

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const locale = toLocale((await params).lang);
  const target = (await isOwner()) ? `/${locale}/owner` : `/${locale}`;
  // Relative, so it holds behind any proxy.
  return new Response(null, { status: 307, headers: privateNoStore({ Location: target }) });
}
