import type { StringKey } from "@/lib/i18n";

export interface MoreEntry {
  href: string;
  titleKey: StringKey;
  subKey: StringKey;
}

/**
 * ನನ್ನದು · Mine: what the reader has saved or is learning. ಮಕ್ಕಳ ಕಥೆಗಳು and ಆಟಗಳು
 * have their own phone tabs, so they are not repeated here.
 */
export const MINE: readonly MoreEntry[] = [
  { href: "/collections", titleKey: "collectionsTitle", subKey: "collectionsSub" },
];

export const EXPLORE: readonly MoreEntry[] = [
  { href: "/dictionary", titleKey: "navDictionary", subKey: "homeDictionarySub" },
  { href: "/learn", titleKey: "learnTitle", subKey: "learnSub" },
  { href: "/proverbs", titleKey: "proverbsTitle", subKey: "proverbsSub" },
];

export const UTILITIES: readonly MoreEntry[] = [
  { href: "/tools", titleKey: "navTools", subKey: "toolsSub" },
  { href: "/search", titleKey: "corpusSearchTitle", subKey: "corpusSearchSub" },
];
