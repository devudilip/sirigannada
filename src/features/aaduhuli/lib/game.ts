import { JUMPS, NEIGHBOURS, POINT_COUNT, TIGER_START } from "./board";

export type Side = "tigers" | "goats";
export type Cell = "t" | "g" | null;
export type Outcome = Side | "draw" | null;

export const GOAT_COUNT = 15;
/** Sources give 5, 6 or all 15; six is used here because nine goats can no longer hold three tigers. */
export const CAPTURES_TO_WIN = 6;
const REPEATS_FOR_DRAW = 3;

export interface Move {
  /** `null` while goats are still being placed from the hand. */
  from: number | null;
  to: number;
  over: number | null;
}

export interface GameState {
  cells: readonly Cell[];
  toPlace: number;
  captured: number;
  turn: Side;
  outcome: Outcome;
  lastMove: Move | null;
  /** How often each position has occurred, for the draw by repetition. */
  seen: Readonly<Record<string, number>>;
}

export function newGame(): GameState {
  const cells: Cell[] = Array.from({ length: POINT_COUNT }, (_, i) => (TIGER_START.includes(i) ? "t" : null));
  return { cells, toPlace: GOAT_COUNT, captured: 0, turn: "goats", outcome: null, lastMove: null, seen: {} };
}

export function tigerMoves(cells: readonly Cell[]): Move[] {
  const captures: Move[] = [];
  const steps: Move[] = [];
  cells.forEach((cell, from) => {
    if (cell !== "t") return;
    for (const { over, to } of JUMPS[from]!) {
      if (cells[over] === "g" && cells[to] === null) captures.push({ from, to, over });
    }
    for (const to of NEIGHBOURS[from]!) if (cells[to] === null) steps.push({ from, to, over: null });
  });
  return [...captures, ...steps];
}

export function goatMoves(cells: readonly Cell[], toPlace: number): Move[] {
  const moves: Move[] = [];
  cells.forEach((cell, i) => {
    if (toPlace > 0) {
      if (cell === null) moves.push({ from: null, to: i, over: null });
    } else if (cell === "g") {
      for (const to of NEIGHBOURS[i]!) if (cells[to] === null) moves.push({ from: i, to, over: null });
    }
  });
  return moves;
}

export function legalMoves(state: Pick<GameState, "cells" | "toPlace" | "turn">): Move[] {
  return state.turn === "tigers" ? tigerMoves(state.cells) : goatMoves(state.cells, state.toPlace);
}

export function positionKey(state: Pick<GameState, "cells" | "toPlace" | "turn">): string {
  return `${state.cells.map((c) => c ?? "-").join("")}${state.toPlace}${state.turn[0]}`;
}

export function sameMove(a: Move, b: Move): boolean {
  return a.from === b.from && a.to === b.to && a.over === b.over;
}

/** Plays a move. An illegal move, or any move after the game has ended, returns the state unchanged. */
export function applyMove(state: GameState, move: Move): GameState {
  if (state.outcome || !legalMoves(state).some((m) => sameMove(m, move))) return state;
  const cells = [...state.cells];
  cells[move.to] = state.turn === "tigers" ? "t" : "g";
  if (move.from !== null) cells[move.from] = null;
  if (move.over !== null) cells[move.over] = null;
  const next = {
    cells,
    toPlace: state.toPlace - (move.from === null ? 1 : 0),
    captured: state.captured + (move.over === null ? 0 : 1),
    turn: (state.turn === "tigers" ? "goats" : "tigers") as Side,
  };
  const key = positionKey(next);
  const seen = { ...state.seen, [key]: (state.seen[key] ?? 0) + 1 };
  return { ...next, lastMove: move, seen, outcome: outcomeOf(next, seen[key]!) };
}

function outcomeOf(state: Pick<GameState, "cells" | "toPlace" | "turn" | "captured">, repeats: number): Outcome {
  if (state.captured >= CAPTURES_TO_WIN) return "tigers";
  // The side to move is stuck: trapped tigers lose, and so do goats with nowhere to step.
  if (legalMoves(state).length === 0) return state.turn === "tigers" ? "goats" : "tigers";
  return repeats >= REPEATS_FOR_DRAW ? "draw" : null;
}
