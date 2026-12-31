/**
 * The 5×5 ಚೌಕಾಬಾರ board. Each seat's home is the middle square of one side. A pawn goes round the
 * 16 outer squares anticlockwise, then the 8 inner squares clockwise, and ends on the centre.
 */
export const SIZE = 5;
export type Seat = 0 | 1 | 2 | 3;
export const OUTER_LENGTH = 16;
/** The square just before the pawn's own home. */
export const LAST_OUTER_STEP = OUTER_LENGTH - 1;
export const HOME_STEP = 24;

/** [row, column] for seat 0, whose home is the bottom side. */
const BASE_PATH: readonly (readonly [number, number])[] = [
  [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [1, 4], [0, 4], [0, 3],
  [0, 2], [0, 1], [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1],
  [3, 1], [2, 1], [1, 1], [1, 2], [1, 3], [2, 3], [3, 3], [3, 2],
  [2, 2],
];

/** Seat 1 sits on the right, 2 at the top, 3 on the left: a quarter turn of the board each. */
function rotate([row, col]: readonly [number, number], turns: number): [number, number] {
  let at: [number, number] = [row, col];
  for (let i = 0; i < turns; i++) at = [SIZE - 1 - at[1], at[0]];
  return at;
}

const PATHS: readonly (readonly number[])[] = [0, 1, 2, 3].map((seat) =>
  BASE_PATH.map((at) => {
    const [row, col] = rotate(at, seat);
    return row * SIZE + col;
  }),
);

/** Board square (0–24, row by row) where `seat`'s pawn stands after `step` steps. */
export function squareAt(seat: Seat, step: number): number {
  return PATHS[seat]![step]!;
}

export const CENTRE = squareAt(0, HOME_STEP);
/** The four crossed homes and the centre: no pawn can be hit here. */
export const SAFE_SQUARES: ReadonlySet<number> = new Set([...([0, 1, 2, 3] as const).map((seat) => squareAt(seat, 0)), CENTRE]);
