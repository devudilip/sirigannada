"use client";

import Link from "next/link";
import { useApp } from "@/components/providers/AppProviders";
import type { ShelfStory, StoryCollection } from "../types";
import { storyUrl } from "../lib/storyUrl";
import { ChildrenSectionHeader } from "./ChildrenSectionHeader";
import { AgeBadge } from "./AgeBadge";
import { StoryThumb } from "./StoryThumb";

/** A story section (e.g. ಪಂಚತಂತ್ರ): its header, then one art-led card per illustrated story. */
export function ChildrenShelf({ collection, stories }: { collection: StoryCollection; stories: ShelfStory[] }) {
  const { locale, t } = useApp();
  return (
    <div className="mx-auto max-w-5xl px-5 pt-8 pb-12">
      <ChildrenSectionHeader collection={collection} count={stories.length} />
      <h2 className="mb-4 text-xl font-semibold">{t("childrenStories")}</h2>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stories.map((story) => (
          <li key={story.slug}>
            <Link href={storyUrl(story)} className="flex h-full flex-col rounded-lg border border-line bg-elevated p-4 transition-colors hover:border-accent active:bg-paper-edge">
              <StoryThumb image={story.image} alt={story.alt} />
              <div className="mt-4 flex items-start justify-between gap-3">
                <h3 className="font-serif text-xl font-semibold text-ink" lang={locale}>{story.title[locale]}</h3>
                <AgeBadge age={story.age} className="mt-1" />
              </div>
              <p className="mt-2 text-base text-secondary" lang={locale}>{story.teaser[locale]}</p>
              <p className="mt-auto pt-3 text-base text-accent">{t("childrenRead")}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
