// @feature Platform Infrastructure (platform-infrastructure)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature Public Visual Design (public-visual-design)
import sign from '@/components/ui/sign.module.css';
import type { Metadata } from 'next';
import { city } from '@/lib/city';
import { toLocale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import { SignInForm } from './sign-in-form';
import styles from './sign-in.module.css';

type Props = PageProps<'/[lang]/owner/sign-in'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: ownerMessages(toLocale((await params).lang)).titles.signIn };
}

export default async function SignInPage({ params }: Props) {
  const locale = toLocale((await params).lang);
  return (
    <main className={`${styles.page} u-container`}>
      <div className={`${styles.card} flow`}>
        <h1 className={`${styles.title} ${sign.plate} ${sign.heading}`}>{city.siteName[locale]}</h1>
        <SignInForm locale={locale} />
      </div>
    </main>
  );
}
