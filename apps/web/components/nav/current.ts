'use client';
// @feature Site Navigation (site-navigation)
// Which entry of the header or the menu stands for the current address.
import { createContext, useContext } from 'react';

/** `exact` entries are home pages; the others also stand for the pages below them. */
export function isCurrent(pathname: string, href: string, exact = false): boolean {
  return pathname === href || (!exact && pathname.startsWith(`${href}/`));
}

/** The address the header was drawn for; null where it is not known (a prerender with parameters). */
export const CurrentPath = createContext<string | null>(null);
export const useCurrentPath = () => useContext(CurrentPath);
