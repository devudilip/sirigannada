"use client";

import { useT } from "@/components/providers/AppProviders";
import { CAPTURES_TO_WIN, type GameState } from "../lib/game";

/** Goats still to be placed, and goats taken. */
export function GoatCount({ game }: { game: GameState }) {
  const t = useT();
  return (
    <div className="mt-4 flex flex-wrap justify-between gap-x-6 text-base text-ink">
      <span>{t("huliInHand", { n: game.toPlace })}</span>
      <span>{t("huliCaptured", { n: game.captured, total: CAPTURES_TO_WIN })}</span>
    </div>
  );
}
