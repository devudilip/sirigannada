"use client";

import { useT } from "@/components/providers/AppProviders";
import { HOME_STEP } from "../lib/board";
import type { GameState } from "../lib/game";
import { PawnMark } from "./PawnMark";

/** Each player's mark, name, pawns home, and whether their inner ring is open yet. */
export function ScoreRow({ state, names }: { state: GameState; names: readonly string[] }) {
  const t = useT();
  return (
    <ul className="mt-4 grid grid-cols-2 gap-2">
      {state.seats.map((seat, i) => (
        <li key={seat} className={`flex items-center gap-2 rounded-md border px-3 py-2 ${i === state.turn ? "border-accent-strong bg-accent-soft" : "border-line bg-elevated"}`}>
          <PawnMark seat={seat} className="size-6 shrink-0" />
          <span className="min-w-0 text-sm leading-snug text-ink">
            <span className="block font-semibold">{names[i]}</span>
            <span className="block">{t("chowkaHomeCount", { n: state.pawns[i]!.filter((s) => s === HOME_STEP).length })}</span>
            <span className="block text-secondary">{t(state.hasHit[i] ? "chowkaInnerOpen" : "chowkaInnerShut")}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
