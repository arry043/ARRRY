/**
 * Determines whether a navigation item is active for the given pathname.
 * Uses segment-boundary matching so '/workshop' does not activate '/work'.
 */
export function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') {
    return pathname === '/';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
