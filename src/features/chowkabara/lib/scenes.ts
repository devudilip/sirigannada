import { squareAt } from "./board";
import { destination, pawnsHitAt, throwValue, type GameState } from "./game";

/**
 * What the board shows while a throw or a move is played back. The game itself has already moved on;
 * `by` and `pawns` are what the players should still be looking at.
 */
export interface Scene {
  /** toss: shells in the air. result: a throw that moves nothing. step: one square of a walk. */
  kind: "toss" | "result" | "step" | "hit" | "back" | "home";
  by: number;
  pawns: GameState["pawns"];
  /** The square to mark, if any. */
  square: number | null;
  /** Players whose pawn was hit, one entry per pawn. */
  victims: readonly number[];
  ms: number;
}

const TOSS_MS = 850;
const RESULT_MS = 1700;
const STEP_MS = 230;
const HIT_MS = 1100;
const BACK_MS = 1300;
const HOME_MS = 1100;

/** After a throw: the toss, then a pause on the result if the turn is lost or no pawn can move. */
export function throwScenes(before: GameState, after: GameState): Scene[] {
  const scene = { by: before.turn, pawns: before.pawns, square: null, victims: [] };
  const toss: Scene = { ...scene, kind: "toss", ms: TOSS_MS };
  return after.note === null ? [toss] : [toss, { ...scene, kind: "result", ms: RESULT_MS }];
}

/** A move, square by square; then the hit, and the pawn that was hit back on its start. */
export function moveScenes(before: GameState, pawn: number, after: GameState): Scene[] {
  if (!before.shells || after === before) return [];
  const by = before.turn;
  const seat = before.seats[by]!;
  const from = before.pawns[by]![pawn]!;
  const value = throwValue(before.shells);
  if (destination(from, value, before.hasHit[by]!) === null) return [];
  const scenes: Scene[] = [];
  let step = from;
  let pawns = before.pawns;
  for (let i = 1; i <= value; i++) {
    step = destination(from, i, before.hasHit[by]!)!;
    pawns = before.pawns.map((steps, player) => (player === by ? steps.map((s, p) => (p === pawn ? step : s)) : steps));
    scenes.push({ kind: "step", by, pawns, square: squareAt(seat, step), victims: [], ms: STEP_MS });
  }
  const square = squareAt(seat, step);
  if (after.note === "hit") {
    const victims = pawnsHitAt(before, by, step).map(([player]) => player);
    scenes.push({ kind: "hit", by, pawns, square, victims, ms: HIT_MS });
    scenes.push({ kind: "back", by, pawns: after.pawns, square: squareAt(before.seats[victims[0]!]!, 0), victims, ms: BACK_MS });
  } else if (after.note === "home") {
    scenes.push({ kind: "home", by, pawns, square, victims: [], ms: HOME_MS });
  }
  return scenes;
}
