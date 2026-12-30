import type { StringKey } from "@/lib/i18n";

export interface NavItem {
  href: string;
  /** Kannada label (always shown first). */
  labelKey: StringKey;
  icon: "home" | "search" | "book" | "stories" | "games" | "more" | "info";
  /** Shown in the header and its section menu only; the five-slot bottom bar stays legible at 320 px. */
  desktopOnly?: boolean;
  /** Shown in the bottom bar only. */
  mobileOnly?: boolean;
}

/**
 * One order everywhere: ಮನೆ · ಕಥೆ · ಆಟಗಳು · ಪುಸ್ತಕ, then the rest. Owner decision 2026-12-30: games were
 * hard to find behind More on a phone, so they take the middle tab. ನಿಘಂಟು moves to the top of More;
 * the home page's search box and its first card still open it.
 */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", labelKey: "navHome", icon: "home" },
  { href: "/children", labelKey: "navStoriesShort", icon: "stories", mobileOnly: true },
  { href: "/children", labelKey: "navChildren", icon: "stories", desktopOnly: true },
  { href: "/games", labelKey: "navGames", icon: "games" },
  { href: "/library", labelKey: "navLibraryShort", icon: "book", mobileOnly: true },
  { href: "/library", labelKey: "navLibrary", icon: "book", desktopOnly: true },
  { href: "/dictionary", labelKey: "navDictionary", icon: "search", desktopOnly: true },
  { href: "/proverbs", labelKey: "proverbsTitle", icon: "info", desktopOnly: true },
  { href: "/learn", labelKey: "learnTitle", icon: "info", desktopOnly: true },
  { href: "/tools", labelKey: "navTools", icon: "info", desktopOnly: true },
  { href: "/more", labelKey: "navMore", icon: "more", mobileOnly: true },
];

export const MOBILE_NAV_ITEMS: NavItem[] = NAV_ITEMS.filter((item) => !item.desktopOnly);
export const DESKTOP_NAV_ITEMS: NavItem[] = NAV_ITEMS.filter((item) => !item.mobileOnly);

/**
 * Desktop header: each section has its own link, so only an exact section matches. The picture-book
 * reader lives at /picturebooks/<slug> but is reached through ಮಕ್ಕಳ ಕಥೆಗಳು, so it lights that link.
 */
export function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/children" && isActive(pathname, "/picturebooks")) return true;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Phone tab bar: More covers the sections it lists (the dictionary included); the children's tab covers the
 * hub, its story pages and the picture-book reader, so a reader is never told they are "in the
 * library" while looking at picture books.
 */
export function isTabActive(pathname: string, href: string): boolean {
  if (href === "/more") return ["/more", "/dictionary", "/search", "/collections", "/tools", "/about", "/credits", "/contact", "/learn", "/proverbs"].some((p) => isActive(pathname, p));
  return isActive(pathname, href);
}
