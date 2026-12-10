// @feature Site Navigation (site-navigation)
// Which entry of the header or the Owner row stands for the current address.

/** `exact` entries are home pages; the others also stand for the pages below them. */
export function isCurrent(pathname: string, href: string, exact = false): boolean {
  return pathname === href || (!exact && pathname.startsWith(`${href}/`));
}
