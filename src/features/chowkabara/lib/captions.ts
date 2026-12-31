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

/** Who is playing, as this screen should name them. */
export interface Cast {
  names: readonly string[];
  /** Possessives: "your", "the phone's", "Player 2's". */
  owners: readonly string[];
  /** The player spoken to as "you", if any. */
  you: number | null;
  /** Whether the person holding this phone plays for that player. */
  controls: (player: number) => boolean;
}

const seatsOf = (count: number) => Array.from({ length: count }, (_, i) => i);

/** One phone: a person against the phone, or friends passing it round. */
export function localCast(locale: Locale, mode: Session["mode"], count: number): Cast {
  if (mode === "friends") {
    return {
      names: seatsOf(count).map((i) => translate(locale, "chowkaPlayerN", { n: i + 1 })),
      owners: seatsOf(count).map((i) => text(locale, "ofPlayerN", { n: i + 1 })),
      you: null,
      controls: () => true,
    };
  }
  return {
    names: seatsOf(count).map((i) => (i === 0 ? translate(locale, "chowkaYou") : count === 2 ? translate(locale, "chowkaPhone") : translate(locale, "chowkaPhoneN", { n: i }))),
    owners: seatsOf(count).map((i) => (i === 0 ? text(locale, "ofYou") : count === 2 ? text(locale, "ofPhone") : text(locale, "ofPhoneN", { n: i }))),
    you: 0,
    controls: (player) => player === 0,
  };
}

/** Each on their own phone. `you` is null for someone only watching. */
export function onlineCast(locale: Locale, you: number | null, count: number): Cast {
  return {
    names: seatsOf(count).map((i) => (i === you ? translate(locale, "chowkaYou") : translate(locale, "chowkaPlayerN", { n: i + 1 }))),
    owners: seatsOf(count).map((i) => (i === you ? text(locale, "ofYou") : text(locale, "ofPlayerN", { n: i + 1 }))),
    you,
    controls: (player) => player === you,
  };
}

/** The two lines above the board: whose turn it is, and what is happening or just happened. */
export function caption(locale: Locale, { names, owners, you, controls }: Cast, game: GameState, scene: Scene | null): Caption {
  const turn = (player: number) => (player === you ? translate(locale, "boardYourTurn") : translate(locale, "chowkaTurnOf", { name: names[player]! }));
  const n = game.shells ? throwValue(game.shells) : 0;

  if (scene) {
    const whose = [...new Set(scene.victims)].map((player) => owners[player]).join(", ");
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
  if (game.note === "draw") return { headline: text(locale, "draw"), detail: text(locale, "drawWhy") };
  if (game.phase === "over") return { headline: translate(locale, "chowkaWon", { name: names[game.turn]! }), detail: "" };
  const yours = controls(game.turn);
  if (game.phase === "move") {
    return { headline: turn(game.turn), detail: yours ? translate(locale, "chowkaPick", { n }) : translate(locale, "chowkaThrew", { name: names[game.turn]!, n }) };
  }
  const again = game.shells !== null && game.noteBy === game.turn;
  const headline = !again ? turn(game.turn) : game.turn === you ? text(locale, "yourTurnAgain") : text(locale, "turnAgain", { name: names[game.turn]! });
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
