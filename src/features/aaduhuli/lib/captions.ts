import { translate } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import type { GameState, Side } from "./game";
import type { Scene } from "./scenes";
import { text } from "./text";

/** Who this screen speaks to. */
export interface Cast {
  /** The one person holding this phone, or null when two share it or they only watch. */
  you: Side | null;
  /** The other side is the phone, not a person. */
  phone: boolean;
}

/** The two lines above the board: whose turn it is, and what is happening or what to do. `ready`: a person here may move now. */
export function caption(locale: Locale, { you, phone }: Cast, game: GameState, scene: Scene | null, ready: boolean): { headline: string; detail: string } {
  const turn = (side: Side) =>
    translate(locale, side === you ? "boardYourTurn" : phone ? "boardPhoneTurn" : side === "goats" ? "huliGoatsTurn" : "huliTigersTurn");
  if (scene) {
    const detail = scene.kind === "walk" ? text(locale, scene.by === "goats" ? "goatWalk" : "tigerWalk") : text(locale, scene.kind);
    // Not "your turn": by now the move is made, and the next turn is the other side's.
    const headline = text(locale, scene.by === you ? "youMoved" : phone ? "phoneMoved" : scene.by === "goats" ? "goatsMoved" : "tigersMoved");
    return { headline, detail };
  }
  const took = game.lastMove?.over != null ? text(locale, "caught") : "";
  if (game.outcome) return { headline: translate(locale, game.outcome === "draw" ? "huliDraw" : game.outcome === "goats" ? "huliGoatsWin" : "huliTigersWin"), detail: took };
  const hint = translate(locale, game.turn === "goats" && game.toPlace > 0 ? "huliPlaceHint" : "huliMoveHint");
  const theirs = you !== null && you !== game.turn && !phone ? text(locale, "wait") : "";
  return { headline: turn(game.turn), detail: took || (ready || game.turn === you ? hint : theirs) };
}
