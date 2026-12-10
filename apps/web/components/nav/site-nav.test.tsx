// @vitest-environment jsdom
// @feature Site Navigation (site-navigation)
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const at = vi.hoisted(() => ({ pathname: '/en', segment: null as string | null }));
const signOut = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => at.pathname,
  useSearchParams: () => new URLSearchParams(),
  useSelectedLayoutSegment: () => at.segment,
}));
vi.mock('better-auth/client', () => ({ createAuthClient: () => ({ signOut }) }));

import { OwnerRow } from './owner-row';
import { SiteHeader } from './site-header';

afterEach(() => {
  cleanup();
  signOut.mockReset();
});

const marked = () =>
  screen
    .getAllByRole('link')
    .filter((a) => a.getAttribute('aria-current') === 'page')
    .map((a) => a.textContent);

function renderAt(pathname: string, segment: string | null = null) {
  Object.assign(at, { pathname, segment });
  render(
    <>
      <SiteHeader locale="en" />
      {pathname.includes('/owner') && <OwnerRow locale="en" />}
    </>,
  );
}

describe('current page', () => {
  it.each([
    ['/en', ['Wall']],
    ['/en/feedback', ['Suggest a feature']],
    ['/en/notes/abc', []],
    ['/en/nowhere', []],
    ['/en/owner', ['Dashboard']],
    ['/en/owner/capture', ['New City Note']],
    ['/en/owner/review', ['Review']],
    ['/en/owner/review/abc', ['Review']],
    ['/en/owner/feedback', ['Moderation']],
  ])('on %s marks %j', (pathname, names) => {
    renderAt(pathname);
    expect(marked()).toEqual(names);
  });
});

describe('Owner row', () => {
  it('is absent on sign-in', () => {
    renderAt('/en/owner/sign-in', 'sign-in');
    expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Wall' })).toBeInTheDocument();
  });

  it.each([
    ['an error answer', () => Promise.resolve({ error: { status: 500 } })],
    ['no connection', () => Promise.reject(new TypeError('offline'))],
  ])('says sign-out failed on %s and stays', async (_, answer) => {
    signOut.mockImplementation(answer);
    renderAt('/en/owner/review');
    const button = screen.getByRole('button', { name: 'Sign out' });
    fireEvent.click(button);
    expect(await screen.findByRole('alert')).toHaveTextContent('Sign-out failed');
    expect(button).toBeEnabled();
  });
});
