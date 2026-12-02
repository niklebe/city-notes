// @feature Map And List Browsing (browse-map-and-list)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// Locale routing (ADR 0017): a page path without a Site Language prefix, public or Owner, is
// redirected to the locale from the remembered cookie or Accept-Language. The redirect varies per
// browser, so it is never cached. API, image, asset and offline paths are excluded; the matcher
// must be a constant, so paths that carry a locale are let through here.
import { NextResponse, type NextRequest } from 'next/server';
import { CACHE_PRIVATE } from './lib/cache-headers';
import { isLocale, LOCALE_COOKIE, negotiateLocale, SITE } from './lib/i18n/locales';

export const localeProxy = (site = SITE) =>
  function proxy(request: NextRequest) {
    if (isLocale(request.nextUrl.pathname.split('/')[1], site)) return NextResponse.next();
    const locale = negotiateLocale(
      request.headers.get('accept-language'),
      request.cookies.get(LOCALE_COOKIE)?.value,
      site,
    );
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${url.pathname === '/' ? '' : url.pathname}`;
    const res = NextResponse.redirect(url, 307);
    res.headers.set('Cache-Control', CACHE_PRIVATE);
    res.headers.set('Vary', 'Accept-Language, Cookie');
    return res;
  };

export const proxy = localeProxy();

export const config = {
  matcher: [
    // Everything except non-page routes.
    '/((?!api|img|_next|serwist|icons|~offline|manifest|favicon|sw|robots|sitemap|.*\\.).*)',
  ],
};
