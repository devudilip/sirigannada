"use client";

import { useT } from "@/components/providers/AppProviders";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BoardLines } from "@/features/aaduhuli/components/BoardLines";
import { PawnMark } from "@/features/chowkabara/components/PawnMark";
import { BoardGameBlock } from "./BoardGameBlock";
import { CrosswordBlock } from "./CrosswordBlock";
import { DailyWordBlock } from "./DailyWordBlock";

/** Games hub: the two daily puzzles with their midnight note, then the traditional board games. */
export function GamesIndex() {
  const t = useT();
  return (
    <div className="flex flex-col gap-8">
      <DailyWordBlock />
      <CrosswordBlock />
      <p className="rule-section pt-3 text-sm text-muted">{t("gamesTomorrowNote")}</p>
      <section className="flex flex-col gap-6">
        <SectionHeading k="gamesTraditional" />
        <BoardGameBlock href="/games/aadu-huli" titleKey="huliTitle" subKey="huliSub" art={<BoardLines strokeWidth={2} className="size-full" />} />
        <BoardGameBlock
          href="/games/chowka-bara"
          titleKey="chowkaTitle"
          subKey="chowkaSub"
          art={
            <div className="grid size-full grid-cols-2 place-items-center border border-line-strong bg-elevated">
              {([0, 1, 2, 3] as const).map((seat) => (
                <PawnMark key={seat} seat={seat} className="size-7" />
              ))}
            </div>
          }
        />
      </section>
    </div>
  );
}
