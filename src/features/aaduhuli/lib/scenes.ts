import { applyMove, type GameState, type Move, type Side } from "./game";

/**
 * What the board shows while a move is played back; the game itself has already moved on.
 * place: a goat is set down. walk: a step. leap: a tiger in the air. caught: the goat it jumped over is taken.
 */
export interface Scene {
  kind: "place" | "walk" | "leap" | "caught";
  by: Side;
  move: Move;
  /** The pieces that are standing still. */
  cells: GameState["cells"];
  toPlace: number;
  captured: number;
  outcome: GameState["outcome"];
  ms: number;
}

const PLACE_MS = 500;
/** As long as `piece-walk` and `piece-leap` in `globals.css`. */
const WALK_MS = 600;
const LEAP_MS = 750;
const CAUGHT_MS = 1700;

export function moveScenes(before: GameState, move: Move, after: GameState = applyMove(before, move)): Scene[] {
  if (after === before) return [];
  const still = (cells: GameState["cells"], ...points: (number | null)[]) => cells.map((cell, i) => (points.includes(i) ? null : cell));
  const scene = { by: before.turn, move, toPlace: after.toPlace, captured: before.captured, outcome: null };
  const landed = { outcome: after.outcome };
  if (move.from === null) return [{ ...scene, ...landed, kind: "place", cells: still(before.cells), ms: PLACE_MS }];
  if (move.over === null) return [{ ...scene, ...landed, kind: "walk", cells: still(before.cells, move.from), ms: WALK_MS }];
  return [
    { ...scene, kind: "leap", cells: still(before.cells, move.from), ms: LEAP_MS },
    { ...scene, ...landed, kind: "caught", cells: after.cells, captured: after.captured, ms: CAUGHT_MS },
  ];
}
