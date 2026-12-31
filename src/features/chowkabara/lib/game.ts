import { HOME_STEP, LAST_OUTER_STEP, SAFE_SQUARES, squareAt, type Seat } from "./board";

export const PAWNS = 4;
export const SHELLS = 4;
/** The third ಚೌಕ or ಬಾರ in a row is lost, and so is the turn. */
const BIG_THROWS_LIMIT = 3;

export type Note = "bust" | "noMove" | "hit" | "home" | "draw" | null;

export interface GameState {
  seats: readonly Seat[];
  /** Steps taken by each seat's four pawns, in the order of `seats`. */
  pawns: readonly (readonly number[])[];
  /** The inner ring opens for a player only after their first hit. */
  hasHit: readonly boolean[];
  /** Index into `seats`. */
  turn: number;
  phase: "throw" | "move" | "over";
  /** Mouth-up shells of the latest throw, kept on show after the move. */
  shells: readonly boolean[] | null;
  bigThrows: number;
  note: Note;
  /** Who the note is about (index into `seats`). */
  noteBy: number;
}

const SEATS_FOR: Record<number, readonly Seat[]> = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };

export function newGame(players: 2 | 3 | 4): GameState {
  const seats = SEATS_FOR[players]!;
  return {
    seats,
    pawns: seats.map(() => Array.from({ length: PAWNS }, () => 0)),
    hasHit: seats.map(() => false),
    turn: 0,
    phase: "throw",
    shells: null,
    bigThrows: 0,
    note: null,
    noteBy: 0,
  };
}

/** One to four mouths up move that many squares (four is ಚೌಕ); none up is ಬಾರ, eight. */
export function throwValue(shells: readonly boolean[]): number {
  return shells.filter(Boolean).length || 8;
}

export const isBig = (value: number) => value === 4 || value === 8;

export function randomShells(random: () => number = Math.random): boolean[] {
  return Array.from({ length: SHELLS }, () => random() < 0.5);
}

/** Where a pawn lands, or null if the throw is too big: the centre, or without a hit the last square before the pawn's own home, is as far as it goes. */
export function destination(step: number, value: number, hasHit: boolean): number | null {
  const to = step + value;
  return to <= (hasHit ? HOME_STEP : LAST_OUTER_STEP) ? to : null;
}

/** Every pawn of every player waits before a closed inner ring, so nobody can move again. */
const isDeadlock = ({ pawns, hasHit }: GameState) => !hasHit.some(Boolean) && pawns.every((steps) => steps.every((step) => step === LAST_OUTER_STEP));

/** Pawns of the player in turn that can use `value`. */
export function movablePawns(state: GameState, value: number): number[] {
  const { turn } = state;
  return state.pawns[turn]!.flatMap((step, i) => (destination(step, value, state.hasHit[turn]!) === null ? [] : [i]));
}

/** Opposing pawns standing on the square, as [player, pawn]; none if the square is safe. */
export function pawnsHitAt(state: GameState, player: number, step: number): [number, number][] {
  const square = squareAt(state.seats[player]!, step);
  if (SAFE_SQUARES.has(square)) return [];
  return state.pawns.flatMap((steps, other) =>
    other === player ? [] : steps.flatMap((s, i) => (squareAt(state.seats[other]!, s) === square ? [[other, i] as [number, number]] : [])),
  );
}

const nextTurn = (state: GameState) => (state.turn + 1) % state.seats.length;

export function throwShells(state: GameState, shells: readonly boolean[]): GameState {
  if (state.phase !== "throw") return state;
  const value = throwValue(shells);
  const bigThrows = isBig(value) ? state.bigThrows + 1 : 0;
  const thrown: GameState = { ...state, shells, bigThrows, note: null, noteBy: state.turn };
  if (bigThrows >= BIG_THROWS_LIMIT) return { ...thrown, note: "bust", turn: nextTurn(state), bigThrows: 0 };
  if (movablePawns(thrown, value).length > 0) return { ...thrown, phase: "move" };
  // Nothing can move: a ಚೌಕ or ಬಾರ still earns its extra throw.
  return { ...thrown, note: "noMove", ...(isBig(value) ? {} : { turn: nextTurn(state), bigThrows: 0 }) };
}

export function movePawn(state: GameState, pawn: number): GameState {
  if (state.phase !== "move" || !state.shells) return state;
  const { turn } = state;
  const value = throwValue(state.shells);
  const from = state.pawns[turn]![pawn];
  const to = from === undefined ? null : destination(from, value, state.hasHit[turn]!);
  if (to === null) {
    // A throw that moves nothing never gets this far, except in a game begun when pawns could still go round again.
    return movablePawns(state, value).length > 0 ? state : { ...state, phase: "throw", note: "noMove", noteBy: turn, turn: nextTurn(state), bigThrows: 0 };
  }
  const hits = pawnsHitAt(state, turn, to);
  const pawns = state.pawns.map((steps, player) =>
    steps.map((step, i) => {
      if (player === turn && i === pawn) return to;
      return hits.some(([p, h]) => p === player && h === i) ? 0 : step;
    }),
  );
  const moved: GameState = {
    ...state,
    pawns,
    hasHit: state.hasHit.map((had, i) => had || (i === turn && hits.length > 0)),
    note: hits.length > 0 ? "hit" : to === HOME_STEP ? "home" : null,
    noteBy: turn,
  };
  if (pawns[turn]!.every((step) => step === HOME_STEP)) return { ...moved, phase: "over" };
  if (isDeadlock(moved)) return { ...moved, phase: "over", note: "draw" };
  const again = isBig(value) || hits.length > 0;
  return again ? { ...moved, phase: "throw" } : { ...moved, phase: "throw", turn: nextTurn(state), bigThrows: 0 };
}
