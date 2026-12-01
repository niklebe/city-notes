'use client';
// @feature Platform Infrastructure (platform-infrastructure)
import { useActionState } from 'react';
import { signIn, type SignInState } from './actions';
import styles from './sign-in.module.css';

export function SignInForm() {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});
  return (
    <form action={action} className={`${styles.form} flow`}>
      <label htmlFor="secret" className={styles.label}>
        Owner secret
      </label>
      <input
        id="secret"
        name="secret"
        type="password"
        autoComplete="current-password"
        required
        className={styles.input}
        aria-describedby={state.error ? 'sign-in-error' : undefined}
      />
      {state.error && (
        <p id="sign-in-error" role="alert" className={styles.error}>
          {state.error === 'throttled'
            ? `Too many attempts. Try again in ${state.retryMinutes} min.`
            : 'That secret is not right.'}
        </p>
      )}
      <button type="submit" disabled={pending} className={styles.button}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
