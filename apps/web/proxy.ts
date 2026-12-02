// @feature Map And List Browsing (browse-map-and-list)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature Owner Interface Language (owner-interface-language)
// Locale routing (ADR 0017): a page path without /el or /en, public or Owner, is redirected to the
// locale from the remembered cookie or Accept-Language. The redirect varies per browser, so it is
// never cached. API, image, asset and offline paths are excluded.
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
    '/((?!el(?:/|$)|en(?:/|$)|api|img|_next|serwist|icons|~offline|manifest|favicon|sw|robots|sitemap|.*\\.).*)',
  ],
};
