import type { Metadata } from "next";
import { ContinueReading } from "@/features/home/components/ContinueReading";
import { DailyProverb } from "@/features/home/components/DailyProverb";
import { Hero } from "@/features/home/components/Hero";
import { FeaturedBook } from "@/features/home/components/FeaturedBook";
import { ExploreGrid } from "@/features/home/components/ExploreGrid";
import { HomeShelf } from "@/features/home/components/HomeShelf";
import { TodayBlock } from "@/features/home/components/TodayBlock";
import { PicturebooksShelf } from "@/features/picturebooks/components/PicturebooksShelf";
import { readChildStories, storyUrl } from "@/features/children/lib/catalog";

/** Names the games too; the layout's shorter description serves every other page. */
export const metadata: Metadata = {
  description: "ಕನ್ನಡದ ನಿಘಂಟು, ಸಾಹಿತ್ಯ, ಗಾದೆಗಳು, ಆಟಗಳು, ಕಲಿಕೆ ಮತ್ತು ಭಾಷಾ ಸಲಕರಣೆಗಳು. Kannada dictionary, literature, proverbs, games, learning, and language tools.",
};

/** Search, resume, choose a destination, then discover daily activities and reading. */
export default function HomePage() {
  const children = readChildStories();
  const leads = children.map((story) => ({ href: storyUrl(story), image: story.image, alt: "", title: story.title.kn, age: story.age }));
  return (
    <div className="mx-auto max-w-7xl px-6 min-[1033px]:px-10 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 md:gap-16 pt-6 md:pt-12">
        <div className="order-1 lg:col-span-3 self-center"><Hero /><div className="mt-6"><ContinueReading /></div></div>
        <div className="order-2 lg:order-3 lg:col-span-5"><ExploreGrid /></div>
        <FeaturedBook />
        <div className="order-4 lg:col-span-5 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <TodayBlock />
          <DailyProverb />
        </div>
        <div className="order-5 lg:col-span-5"><PicturebooksShelf leads={leads} leadCount={children.length} /></div>
        <div className="order-6 lg:col-span-5"><HomeShelf /></div>
      </div>
    </div>
  );
}
