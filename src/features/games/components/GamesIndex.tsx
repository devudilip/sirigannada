"use client";

import { useT } from "@/components/providers/AppProviders";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BoardLines } from "@/features/aaduhuli/components/BoardLines";
import { Seeds } from "@/features/aliguli/components/Seeds";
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
        <p className="-mt-3 text-base text-secondary">{t("gamesTraditionalSub")}</p>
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
        <BoardGameBlock
          href="/games/aliguli-mane"
          titleKey="aliguliTitle"
          subKey="aliguliSub"
          art={
            <div className="grid size-full grid-cols-2 gap-1 rounded-md border border-line-strong bg-elevated p-1">
              {[5, 3, 1, 4].map((count) => (
                <Seeds key={count} count={count} className="size-full rounded-full border border-line-strong bg-surface" />
              ))}
            </div>
          }
        />
      </section>
    </div>
  );
}
