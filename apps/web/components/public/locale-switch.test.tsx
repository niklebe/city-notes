// @vitest-environment jsdom
// @feature City Configuration (city-configuration)
// @feature Map And List Browsing (browse-map-and-list)
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocaleSwitch } from './locale-switch';

vi.mock('next/navigation', () => ({
  usePathname: () => '/en/feedback',
  useRouter: () => ({ push: () => {} }),
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(cleanup);

const links = (languages: string[]) => {
  render(<LocaleSwitch locale="en" site={{ languages, defaultLanguage: 'en' }} />);
  return screen.queryAllByRole('link').map((a) => a.getAttribute('href'));
};

describe('language switch', () => {
  it('is absent in a city with one language', () => {
    expect(links(['en'])).toEqual([]);
  });

  it('is a link to the other of two', () => {
    expect(links(['el', 'en'])).toEqual(['/el/feedback']);
    expect(screen.getByRole('link', { name: 'Ελληνικά' })).toBeDefined();
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('lets the Viewer pick any of the others of three', () => {
    // `site` also says which prefix the address carries.
    expect(links(['en', 'fr', 'de'])).toEqual(['/fr/feedback', '/de/feedback']);
    expect(screen.getByRole('group', { name: 'Language' })).toBeDefined();
  });
});
