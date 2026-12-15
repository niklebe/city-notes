// @feature City Note Capture (city-note-capture)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Site Navigation (site-navigation)
// Root layout of the offline fallback, the one page without a locale: its script sets the
// language (components/pwa/offline-notice.tsx).
import type { Metadata, Viewport } from 'next';
import { PwaProvider } from '@/components/pwa/pwa-provider';
import { city } from '@/lib/city';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import '../globals.css';
import { THEME_COLOR } from '@/lib/theme-colors';

const siteName = city.siteName[city.defaultLanguage]!;

export const metadata: Metadata = {
  title: `Offline · ${siteName}`,
  applicationName: siteName,
  appleWebApp: { capable: true, title: siteName, statusBarStyle: 'default' },
  icons: { apple: '/icons/apple-touch-icon.png', icon: '/icons/icon-192.png' },
  robots: 'noindex',
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  viewportFit: 'cover',
};

export default function OfflineLayout({ children }: { children: React.ReactNode }) {
  return (
    // The script changes `lang` to the language it shows.
    <html lang={DEFAULT_LOCALE} suppressHydrationWarning>
      <body>
        <PwaProvider>{children}</PwaProvider>
      </body>
    </html>
  );
}
