// @feature Map And List Browsing (browse-map-and-list)
// @feature Platform Infrastructure (platform-infrastructure)
// Locale routing (design.md D16): a public path without /el or /en is redirected to the locale
// from the remembered cookie or Accept-Language. The redirect varies per Viewer, so it is never
// cached (the `/` rule in lib/cache-headers.ts). Owner, API, image and asset paths are excluded.
import { NextResponse, type NextRequest } from 'next/server';
import { CACHE_PRIVATE } from './lib/cache-headers';
import { LOCALE_COOKIE, negotiateLocale } from './lib/i18n/locales';

export function proxy(request: NextRequest) {
  const locale = negotiateLocale(
    request.headers.get('accept-language'),
    request.cookies.get(LOCALE_COOKIE)?.value,
  );
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${url.pathname === '/' ? '' : url.pathname}`;
  const res = NextResponse.redirect(url, 307);
  res.headers.set('Cache-Control', CACHE_PRIVATE);
  res.headers.set('Vary', 'Accept-Language, Cookie');
  return res;
}

export const config = {
  matcher: [
    // Everything except paths that already carry a locale and non-page routes.
    '/((?!el(?:/|$)|en(?:/|$)|owner|api|img|_next|serwist|icons|~offline|manifest|favicon|sw|robots|sitemap|.*\\.).*)',
  ],
};
