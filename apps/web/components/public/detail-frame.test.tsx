// @vitest-environment jsdom
// @feature Map And List Browsing (browse-map-and-list)
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DetailSlot, useDetailFrame, usePanelTarget } from './detail-context';
import { DetailControl } from './detail-control';
import { DetailFrame } from './detail-frame';

const nav = { pathname: '/en/notes/a', back: vi.fn() };
vi.mock('next/navigation', () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ back: nav.back }),
}));

let wide = true;
beforeEach(() => {
  nav.pathname = '/en/notes/a';
  nav.back.mockClear();
  window.matchMedia = ((query: string) => ({
    matches: wide,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

const Body = () => (
  <div data-frame={useDetailFrame()}>
    <DetailControl locale="en" />
    <h1 tabIndex={-1}>Caption</h1>
  </div>
);

/** The wall's column, as BrowseView gives it to the panel. */
function Column() {
  const { setTarget } = usePanelTarget();
  const [name] = useState('column');
  return <div ref={setTarget} data-testid={name} />;
}

const open = () =>
  render(
    <DetailSlot
      detail={
        <DetailFrame locale="en" id="a" title="Caption">
          <Body />
        </DetailFrame>
      }
    >
      <Column />
    </DetailSlot>,
  );

const frameOf = (el: HTMLElement) => el.querySelector('[data-frame]')!.getAttribute('data-frame');

describe('City Note details frame', () => {
  it('is a panel in the wall’s column on wide screens', () => {
    wide = true;
    open();
    const panel = screen.getByTestId('detail-panel');
    expect(screen.getByTestId('column').contains(panel)).toBe(true);
    expect(frameOf(panel)).toBe('panel');
    expect(document.activeElement?.textContent).toBe('Caption');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('closes the panel with its button and with Escape', () => {
    wide = true;
    open();
    fireEvent.click(screen.getByRole('button', { name: /Back/ }));
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(nav.back).toHaveBeenCalledTimes(2);
  });

  it('is a dialog on phones, closed by its button and by Escape', () => {
    wide = false;
    open();
    const modal = screen.getByRole('dialog', { name: 'Caption' });
    expect(frameOf(modal)).toBe('modal');
    expect(document.activeElement?.textContent).toBe('Caption');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.keyDown(modal, { key: 'Escape' });
    expect(nav.back).toHaveBeenCalledTimes(2);
  });

  it('shows nothing once the address is no longer the City Note’s', () => {
    wide = false;
    nav.pathname = '/en';
    open();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
