// @feature Platform Infrastructure (platform-infrastructure)
import type { Metadata } from 'next';
import { SignInForm } from './sign-in-form';
import styles from './sign-in.module.css';

export const metadata: Metadata = { title: 'Owner sign-in · Rediculous Athens', robots: 'noindex' };

export default function SignInPage() {
  return (
    <main className={`${styles.page} u-container`}>
      <div className={`${styles.card} flow`}>
        <h1 className={styles.title}>Rediculous Athens</h1>
        <p className={styles.lede}>
          Owner sign-in. Once per device; you stay signed in for a year.
        </p>
        <SignInForm />
      </div>
    </main>
  );
}
