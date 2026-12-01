// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Capture (city-note-capture)
// Root layout for the Owner's pages and the offline fallback (English only, not localized).
import type { Metadata, Viewport } from 'next';
import { PwaProvider } from '@/components/pwa/pwa-provider';
import '../globals.css';

export const metadata: Metadata = {
  title: 'Rediculous Athens',
  description: 'Everyday infrastructure absurdities of central Athens, on a photo wall and a map.',
  applicationName: 'Rediculous Athens',
  appleWebApp: { capable: true, title: 'Rediculous Athens', statusBarStyle: 'default' },
  icons: { apple: '/icons/apple-touch-icon.png', icon: '/icons/icon-192.png' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfaf7' },
    { media: '(prefers-color-scheme: dark)', color: '#141413' },
  ],
  viewportFit: 'cover',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body>
        <PwaProvider>{children}</PwaProvider>
      </body>
    </html>
  );
}
