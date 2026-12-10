'use client';
// @feature Platform Infrastructure (platform-infrastructure)
// @feature Owner Interface Language (owner-interface-language)
// Signs in through Better Auth's HTTP endpoint, so its throttle and origin check apply.
import { createAuthClient } from 'better-auth/client';
import { Label } from 'radix-ui';
import { type SubmitEvent, useState } from 'react';
import { useHydrated } from '@/components/ui/use-hydrated';
import ui from '@/components/ui/ui.module.css';
import type { Locale } from '@/lib/i18n/locales';
import { ownerMessages, type OwnerMessages } from '@/lib/i18n/owner';
import styles from './sign-in.module.css';

const authClient = createAuthClient();

type Failure = { kind: 'wrong-credentials' | 'unknown' } | { kind: 'throttled'; minutes: number };

function message(t: OwnerMessages['signIn'], failure: Failure): string {
  if (failure.kind === 'throttled') return t.throttled(failure.minutes);
  if (failure.kind === 'wrong-credentials') return t.wrongCredentials;
  return t.failed;
}

export function SignInForm({ locale }: { locale: Locale }) {
  const t = ownerMessages(locale).signIn;
  const [failure, setFailure] = useState<Failure>();
  const [pending, setPending] = useState(false);
  // False in the server-rendered HTML: the button waits until the script can handle the form.
  const ready = useHydrated();

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setFailure(undefined);
    let retryAfterS = 0;
    const { error } = await authClient.signIn
      .email(
        { email: String(form.get('email')), password: String(form.get('password')) },
        {
          onError: (ctx) => void (retryAfterS = Number(ctx.response?.headers.get('x-retry-after'))),
        },
      )
      .catch(() => ({ error: { status: 0 } }));
    if (!error) {
      // A full load, so nothing rendered for a Viewer is reused.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- see above
      window.location.assign(`/${locale}/owner/capture`);
      return;
    }
    setPending(false);
    if (error.status === 429)
      setFailure({ kind: 'throttled', minutes: Math.max(1, Math.ceil(retryAfterS / 60)) });
    else if (error.status === 400 || error.status === 401)
      setFailure({ kind: 'wrong-credentials' });
    else setFailure({ kind: 'unknown' });
  }

  const describedBy = failure ? 'sign-in-error' : undefined;
  return (
    // method="post": a submit before the script has loaded never puts the password in the URL.
    <form method="post" onSubmit={submit} className={`${styles.form} flow`}>
      <Label.Root htmlFor="email" className={styles.label}>
        {t.email}
      </Label.Root>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="username"
        required
        className={ui.field}
        aria-describedby={describedBy}
      />
      <Label.Root htmlFor="password" className={styles.label}>
        {t.password}
      </Label.Root>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        className={ui.field}
        aria-describedby={describedBy}
      />
      {failure && (
        <p id="sign-in-error" role="alert" className={styles.error}>
          {message(t, failure)}
        </p>
      )}
      <button
        type="submit"
        disabled={!ready || pending}
        className={`${ui.primary} ${styles.button}`}
      >
        {pending ? t.pending : t.submit}
      </button>
    </form>
  );
}
