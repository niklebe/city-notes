// @feature City Note Capture (city-note-capture)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// Root layout of the offline fallback, the one page without a locale: its script sets the
// language (components/pwa/offline-notice.tsx).
import type { Metadata, Viewport } from 'next';
import { PwaProvider } from '@/components/pwa/pwa-provider';
import { city } from '@/lib/city';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import '../globals.css';

export const metadata: Metadata = {
  title: `Offline · ${city.siteName}`,
  applicationName: city.siteName,
  appleWebApp: { capable: true, title: city.siteName, statusBarStyle: 'default' },
  icons: { apple: '/icons/apple-touch-icon.png', icon: '/icons/icon-192.png' },
  robots: 'noindex',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfaf7' },
    { media: '(prefers-color-scheme: dark)', color: '#141413' },
  ],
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
