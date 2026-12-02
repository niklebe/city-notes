// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Capture (city-note-capture)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// Root layout of the Owner's pages, under /{code}/owner for each Site Language (ADR 0017). Separate from the
// public layout, so the Owner screens keep their own chrome.
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { LanguageBar } from '@/components/owner/language-bar';
import { PwaProvider } from '@/components/pwa/pwa-provider';
import { isLocale, LOCALES, messages } from '@/lib/i18n';
import '../../../globals.css';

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
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfaf7' },
    { media: '(prefers-color-scheme: dark)', color: '#141413' },
  ],
  viewportFit: 'cover',
};

export default async function OwnerLayout({ children, params }: LayoutProps<'/[lang]/owner'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang}>
      <body>
        <PwaProvider>
          <LanguageBar locale={lang} />
          {children}
        </PwaProvider>
      </body>
    </html>
  );
}
