"use client";

import { useT } from "@/components/providers/AppProviders";
import { CAPTURES_TO_WIN, type GameState } from "../lib/game";

/** Goats still to be placed, and goats taken; the second is marked at the moment it grows. */
export function GoatCount({ game, flash }: { game: Pick<GameState, "toPlace" | "captured">; flash: boolean }) {
  const t = useT();
  return (
    <div className="mt-4 flex flex-wrap justify-between gap-x-6 text-base text-ink">
      <span>{t("huliInHand", { n: game.toPlace })}</span>
      <span className={flash ? "-mx-2 rounded-md bg-accent-soft px-2 text-accent-text" : ""}>{t("huliCaptured", { n: game.captured, total: CAPTURES_TO_WIN })}</span>
    </div>
  );
}
