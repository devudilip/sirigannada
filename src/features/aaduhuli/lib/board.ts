/**
 * The ಆಡು ಹುಲಿ board: 23 points. An apex, three crossbars of six points, and a base of four.
 * Four slanting lines run from the apex to the base; two short sides join the ends of the crossbars.
 * Every step and every jump follows one of these lines, so both are derived from `LINES`.
 */
const range = (from: number, count: number) => Array.from({ length: count }, (_, i) => from + i);

export const LINES: readonly (readonly number[])[] = [
  range(1, 6),
  range(7, 6),
  range(13, 6),
  range(19, 4),
  ...range(0, 4).map((k) => [0, 2 + k, 8 + k, 14 + k, 19 + k]),
  [1, 7, 13],
  [6, 12, 18],
];

export const POINT_COUNT = 23;
/** One tiger on the apex, two on the inner points just below it. */
export const TIGER_START: readonly number[] = [0, 3, 4];

export interface Jump {
  over: number;
  to: number;
}

const neighbours: number[][] = Array.from({ length: POINT_COUNT }, () => []);
const jumps: Jump[][] = Array.from({ length: POINT_COUNT }, () => []);
for (const line of LINES) {
  for (const path of [line, [...line].reverse()]) {
    path.forEach((point, i) => {
      const next = path[i + 1];
      const beyond = path[i + 2];
      if (next === undefined) return;
      neighbours[point]!.push(next);
      if (beyond !== undefined) jumps[point]!.push({ over: next, to: beyond });
    });
  }
}

export const NEIGHBOURS: readonly (readonly number[])[] = neighbours;
export const JUMPS: readonly (readonly Jump[])[] = jumps;

const APEX_Y = 5;
const BASE_Y = 97;
const BASE_X = [10, 35, 65, 90] as const;
const ROW_Y = [46.5, 63, 79.5] as const;
const SIDE_X = [3, 97] as const;

/** Drawing position of each point, in percent of a square board. The slants stay straight. */
export const POSITIONS: readonly { x: number; y: number }[] = [
  { x: 50, y: APEX_Y },
  ...ROW_Y.flatMap((y) => {
    const t = (y - APEX_Y) / (BASE_Y - APEX_Y);
    return [SIDE_X[0], ...BASE_X.map((x) => 50 + (x - 50) * t), SIDE_X[1]].map((x) => ({ x, y }));
  }),
  ...BASE_X.map((x) => ({ x, y: BASE_Y })),
];
