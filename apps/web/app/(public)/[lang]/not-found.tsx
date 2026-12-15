'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Site Navigation (site-navigation)
// @feature Public Visual Design (public-visual-design)
// A missing City Note or address. `not-found` gets no params, so the language is read here.
import sign from '@/components/ui/sign.module.css';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ui from '@/components/ui/ui.module.css';
import print from '@/components/public/print.module.css';
import { isLocale, messages } from '@/lib/i18n';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';

export default function NotFound() {
  const { lang } = useParams<{ lang: string }>();
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = messages(locale).notFound;
  return (
    <main className="u-container" style={{ paddingBlock: 'var(--space-xl)' }}>
      <div className={`${print.print} ${print.text} flow`}>
        <h1 className={`${sign.plate} ${sign.heading}`}>{t.heading}</h1>
        <p>{t.body}</p>
        <p>
          <Link className={ui.button} href={`/${locale}`}>
            {t.back}
          </Link>
        </p>
      </div>
    </main>
  );
}
