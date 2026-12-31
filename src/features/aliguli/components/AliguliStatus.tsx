"use client";

import { useApp } from "@/components/providers/AppProviders";
import type { Frame, GameState, Player } from "../lib/game";
import { text } from "../lib/text";
import type { LastTurn } from "./AliguliGame";

interface Props {
  game: GameState;
  frame: Frame | null;
  last: LastTurn | null;
  names: readonly [string, string];
  /** The one person this screen speaks to as "you", if any. */
  you: Player | null;
  /** What to say while someone else plays, in place of their name. */
  otherTurn?: string;
}

/** Two lines above the board: whose turn it is, and what the last turn brought. */
export function AliguliStatus({ game, frame, last, names, you, otherTurn }: Props) {
  const { locale, t } = useApp();
  const result = last ? text(locale, last.taken > 0 ? "took" : "tookNone", { name: names[last.by], n: last.taken }) : "";

  if (frame && last) {
    const detail = frame.kind === "capture" ? result : frame.kind === "empty" ? text(locale, "empty") : text(locale, "hand", { n: frame.hand });
    return (
      <div className="mb-1 min-h-14">
        <p className="text-lg font-semibold text-ink">{text(locale, "sowing", { name: names[last.by] })}</p>
        <p className="text-sm text-secondary">{detail}</p>
      </div>
    );
  }

  let headline: string;
  if (game.outcome === "draw") headline = text(locale, "draw");
  else if (game.outcome !== null) headline = text(locale, "won", { name: names[game.outcome] });
  else if (game.turn === you) headline = t("boardYourTurn");
  else headline = otherTurn ?? text(locale, "turnOf", { name: names[game.turn] });
  const hint = you !== null ? "hint" : game.turn === 0 ? "hintNear" : "hintFar";
  const note = game.outcome !== null ? text(locale, "leftovers") : result || (you === null || game.turn === you ? text(locale, hint) : "");
  return (
    <div aria-live="polite" className="mb-1 min-h-14">
      <p className="text-lg font-semibold text-ink">{headline}</p>
      <p className="text-sm text-secondary">{note}</p>
    </div>
  );
}
