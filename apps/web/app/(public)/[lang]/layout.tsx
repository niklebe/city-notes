// @feature Owner Dashboard (owner-dashboard)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// Root layout for the public, localized site (/{code} per Site Language). The Owner's pages have their own root
// layout in app/(owner), so they keep their own chrome.
import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LocaleSwitch } from '@/components/public/locale-switch';
import { isLocale, LOCALES, messages } from '@/lib/i18n';
import '../../globals.css';
import s from './layout.module.css';

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = messages(lang);
  return {
    title: { default: t.site.name, template: `%s · ${t.site.name}` },
    description: t.site.tagline,
    applicationName: t.site.name,
    icons: { apple: '/icons/apple-touch-icon.png', icon: '/icons/icon-192.png' },
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])) },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#efeadf' },
    { media: '(prefers-color-scheme: dark)', color: '#17140f' },
  ],
  viewportFit: 'cover',
};

export default async function PublicLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = messages(lang);
  return (
    <html lang={lang}>
      <body className={s.body}>
        <header className={s.header}>
          <Link className={s.brand} href={`/${lang}`}>
            <span className={s.brandName}>{t.site.name}</span>
          </Link>
          <nav className={s.nav} aria-label={t.site.name}>
            <Link className={s.wallLink} href={`/${lang}`}>
              {t.site.nav.wall}
            </Link>
            <Link href={`/${lang}/feedback`}>{t.site.nav.feedback}</Link>
            <LocaleSwitch locale={lang} />
          </nav>
        </header>
        {children}
        <footer className={s.footer}>
          <p>{t.footer.mapData}</p>
          <p>{[t.footer.addresses, t.footer.boundaries].filter(Boolean).join(' ')}</p>
          {/* The dashboard for the Owner, sign-in for anyone else: the way in from the installed app. */}
          <p>
            <Link href={`/${lang}/owner`} prefetch={false}>
              {t.footer.ownerSignIn}
            </Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
