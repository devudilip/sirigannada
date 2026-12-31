import { translate } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { throwValue, type GameState } from "./game";
import type { Scene } from "./scenes";
import type { Session } from "./session";
import { text } from "./text";

export interface Caption {
  headline: string;
  detail: string;
}

/** Player names in order: "You" and the phone's, or numbered friends. */
export function playerNames(locale: Locale, mode: Session["mode"], count: number): string[] {
  return Array.from({ length: count }, (_, i) => {
    if (mode === "friends") return translate(locale, "chowkaPlayerN", { n: i + 1 });
    if (i === 0) return translate(locale, "chowkaYou");
    return count === 2 ? translate(locale, "chowkaPhone") : translate(locale, "chowkaPhoneN", { n: i });
  });
}

/** "Your", "the phone's", "Player 2's": each owner once. */
export function ownersOf(locale: Locale, mode: Session["mode"], count: number, players: readonly number[]): string {
  const owner = (i: number) => {
    if (mode === "friends") return text(locale, "ofPlayerN", { n: i + 1 });
    if (i === 0) return text(locale, "ofYou");
    return count === 2 ? text(locale, "ofPhone") : text(locale, "ofPhoneN", { n: i });
  };
  return [...new Set(players)].map(owner).join(", ");
}

/** The two lines above the board: whose turn it is, and what is happening or just happened. */
export function caption(locale: Locale, mode: Session["mode"], game: GameState, scene: Scene | null): Caption {
  const count = game.seats.length;
  const names = playerNames(locale, mode, count);
  const you = (player: number) => mode === "phone" && player === 0;
  const turn = (player: number) => (you(player) ? translate(locale, "boardYourTurn") : translate(locale, "chowkaTurnOf", { name: names[player]! }));
  const n = game.shells ? throwValue(game.shells) : 0;

  if (scene) {
    const whose = ownersOf(locale, mode, count, scene.victims);
    const detail = {
      toss: () => text(locale, "tossing"),
      result: () => outcome(locale, game, names, n),
      step: () => text(locale, "moving", { n }),
      hit: () => text(locale, "hit", { whose }),
      back: () => text(locale, "back", { whose }),
      home: () => translate(locale, "chowkaHome", { name: names[scene.by]! }),
    }[scene.kind]();
    return { headline: turn(scene.by), detail };
  }
  if (game.phase === "over") return { headline: translate(locale, "chowkaWon", { name: names[game.turn]! }), detail: "" };
  const yours = mode === "friends" || game.turn === 0;
  if (game.phase === "move") {
    return { headline: turn(game.turn), detail: yours ? translate(locale, "chowkaPick", { n }) : translate(locale, "chowkaThrew", { name: names[game.turn]!, n }) };
  }
  const again = game.shells !== null && game.noteBy === game.turn;
  const headline = !again ? turn(game.turn) : you(game.turn) ? text(locale, "yourTurnAgain") : text(locale, "turnAgain", { name: names[game.turn]! });
  const before = game.shells ? outcome(locale, game, names, n) : "";
  return { headline, detail: before || (yours ? text(locale, "throwNow") : "") };
}

/** What the last throw or move came to. */
function outcome(locale: Locale, game: GameState, names: readonly string[], n: number): string {
  const name = names[game.noteBy]!;
  if (game.note === "bust") return translate(locale, "chowkaBust", { name });
  if (game.note === "noMove") return translate(locale, "chowkaNoMove", { name, n });
  if (game.note === "hit") return text(locale, "lastHit", { name });
  if (game.note === "home") return translate(locale, "chowkaHome", { name });
  return translate(locale, "chowkaThrew", { name, n });
}
