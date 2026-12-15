// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Capture (city-note-capture)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Site Navigation (site-navigation)
// Root layout of the Owner's pages, under /{code}/owner for each Site Language (ADR 0017). Separate from the
// public layout for the PWA metadata and `noindex`; the header is the same one.
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { OwnerEnd, OwnerEntries } from '@/components/nav/owner-menu';
import { SiteHeader } from '@/components/nav/site-header';
import { UnsavedCaptureProvider } from '@/components/nav/unsaved-capture';
import { PwaProvider } from '@/components/pwa/pwa-provider';
import { isLocale, LOCALES, messages } from '@/lib/i18n';
import '../../../globals.css';
import { THEME_COLOR } from '@/lib/theme-colors';

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<'/[lang]/owner'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = messages(lang);
  return {
    title: { default: t.site.name, template: `%s · ${t.site.name}` },
    description: t.site.tagline,
    applicationName: t.site.name,
    appleWebApp: { capable: true, title: t.site.name, statusBarStyle: 'default' },
    icons: { apple: '/icons/apple-touch-icon.png', icon: '/icons/icon-192.png' },
    robots: 'noindex',
  };
}

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  viewportFit: 'cover',
};

export default async function OwnerLayout({ children, params }: LayoutProps<'/[lang]/owner'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang}>
      <body>
        <PwaProvider>
          <UnsavedCaptureProvider>
            <SiteHeader locale={lang} ownerMenu={{ entries: <OwnerEntries locale={lang} />, end: <OwnerEnd locale={lang} /> }} />
            {children}
          </UnsavedCaptureProvider>
        </PwaProvider>
      </body>
    </html>
  );
}
