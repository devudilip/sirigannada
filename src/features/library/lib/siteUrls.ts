import { readAdultStories, readChildCollections, readChildStories, storyUrl } from "@/features/children/lib/catalog";
import { ADULT_STORIES_URL, sectionUrl } from "@/features/children/lib/sections";
import { HISTORY_URL, SANGATHIGALU_URL, historySeriesUrl, historyStoryUrl, readAllHistoryStories, readHistorySeries } from "@/features/history/lib/catalog";
import type { MetadataRoute } from "next";
import { readBooksManifest } from "./readManifest";

/** Canonical origin. Keep in sync with `metadataBase` in src/app/layout.tsx. */
export const SITE_URL = "https://www.sirigannada.in";

type StaticEntry = {
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
};

const STATIC_ENTRIES: readonly StaticEntry[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/dictionary", changeFrequency: "weekly", priority: 0.9 },
  { path: "/children", changeFrequency: "weekly", priority: 0.9 },
  { path: "/library", changeFrequency: "weekly", priority: 0.9 },
  { path: "/search", changeFrequency: "monthly", priority: 0.6 },
  { path: "/about", changeFrequency: "yearly", priority: 0.4 },
  { path: "/apps", changeFrequency: "yearly", priority: 0.4 },
  { path: "/credits", changeFrequency: "yearly", priority: 0.4 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.4 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/more", changeFrequency: "yearly", priority: 0.4 },
  { path: "/tools", changeFrequency: "yearly", priority: 0.6 },
  { path: "/proverbs", changeFrequency: "monthly", priority: 0.6 },
  { path: "/tools/transliterate", changeFrequency: "yearly", priority: 0.5 },
  { path: "/tools/numbers", changeFrequency: "yearly", priority: 0.5 },
  { path: "/tools/convert", changeFrequency: "yearly", priority: 0.5 },
  { path: "/tools/text-health", changeFrequency: "yearly", priority: 0.5 },
  { path: "/learn", changeFrequency: "yearly", priority: 0.6 },
  { path: "/learn/alphabet", changeFrequency: "yearly", priority: 0.6 },
  { path: "/learn/varga", changeFrequency: "yearly", priority: 0.6 },
  { path: "/games", changeFrequency: "monthly", priority: 0.7 },
  { path: "/games/word", changeFrequency: "daily", priority: 0.6 },
  { path: "/games/padabandha", changeFrequency: "daily", priority: 0.6 },
  { path: "/games/aadu-huli", changeFrequency: "yearly", priority: 0.6 },
  { path: "/games/chowka-bara", changeFrequency: "yearly", priority: 0.6 },
  { path: "/games/aliguli-mane", changeFrequency: "yearly", priority: 0.6 },
];

/**
 * Every indexable URL: the fixed routes plus one page per book in the committed
 * manifest. Read at build time — `next build` with output: "export" freezes this
 * into out/sitemap.xml.
 */
export function siteSitemapEntries(): MetadataRoute.Sitemap {
  const manifest = readBooksManifest();
  const lastModified = manifest.builtAt || undefined;

  return [
    ...STATIC_ENTRIES.map((entry) => ({
      url: `${SITE_URL}${entry.path === "/" ? "" : entry.path}`,
      lastModified,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    })),
    ...readChildCollections().map((c) => ({ url: `${SITE_URL}${sectionUrl(c.slug)}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${SITE_URL}${ADULT_STORIES_URL}`, changeFrequency: "monthly" as const, priority: 0.6 },
    ...[...readChildStories(), ...readAdultStories()].map((s) => ({ url: `${SITE_URL}${storyUrl(s)}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${SITE_URL}${HISTORY_URL}`, changeFrequency: "monthly" as const, priority: 0.6 },
    ...readHistorySeries().map((s) => ({ url: `${SITE_URL}${historySeriesUrl(s.slug)}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...readAllHistoryStories().map((s) => ({ url: `${SITE_URL}${historyStoryUrl(s)}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...(readAllHistoryStories("sangathigalu").length
      ? [
          { url: `${SITE_URL}${SANGATHIGALU_URL}`, changeFrequency: "monthly" as const, priority: 0.6 },
          ...readHistorySeries("sangathigalu").map((s) => ({ url: `${SITE_URL}${historySeriesUrl(s.slug, "sangathigalu")}`, changeFrequency: "monthly" as const, priority: 0.6 })),
          ...readAllHistoryStories("sangathigalu").map((s) => ({ url: `${SITE_URL}${historyStoryUrl(s, "sangathigalu")}`, changeFrequency: "monthly" as const, priority: 0.8 })),
        ]
      : []),
    ...manifest.books.map((book) => ({
      url: `${SITE_URL}/library/${book.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
