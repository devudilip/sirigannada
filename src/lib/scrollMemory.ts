/**
 * Where to put the page once a shelf is ready, or null to leave it alone. On a slow phone the
 * reader can be scrolling long before the script is ready, so a page is moved only when there is
 * a saved place to return to and nobody has touched it since.
 */
export function scrollToRestore(saved: number, touched: boolean): number | null {
  return saved > 0 && !touched ? saved : null;
}
