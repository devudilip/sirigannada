import type { Engine } from "@/features/online/lib/engine";
import { chooseMove } from "./ai";
import { applyMove, legalMoves, newGame, type GameState, type Move, type Side } from "./game";
import { moveScenes } from "./scenes";

/** Goats always begin, so they sit first. */
export const SIDES: readonly [Side, Side] = ["goats", "tigers"];

const isPoint = (value: unknown): value is number => Number.isInteger(value);
const orNull = (value: unknown): value is number | null => value === null || isPoint(value);

export const HULI: Engine<GameState, Move> = {
  sizes: [2],
  swaps: true,
  create: newGame,
  turn: (game) => (game.outcome ? null : SIDES.indexOf(game.turn)),
  // Only the shape is checked here; `applyMove` accepts nothing but a legal move.
  parse: (raw) => {
    const { from, to, over } = (raw ?? {}) as Record<string, unknown>;
    return orNull(from) && isPoint(to) && orNull(over) ? { from, to, over } : null;
  },
  play: applyMove,
  showMs: (before, move, after) => moveScenes(before, move, after).reduce((sum, scene) => sum + scene.ms, 0),
  auto: (game) => chooseMove(game, "medium") ?? legalMoves(game)[0]!,
  // The list of past positions grows with every move, and only the server needs it.
  trim: (game) => ({ ...game, seen: {} }),
};
