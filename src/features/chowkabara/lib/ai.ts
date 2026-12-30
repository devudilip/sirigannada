import { HOME_STEP, OUTER_LENGTH, SAFE_SQUARES, squareAt } from "./board";
import { destination, movablePawns, pawnsHitAt, throwValue, type GameState } from "./game";

/** Chance of each throw with four fair shells. */
const ODDS: readonly (readonly [number, number])[] = [[1, 4 / 16], [2, 6 / 16], [3, 4 / 16], [4, 1 / 16], [8, 1 / 16]];

/** Rough chance that an opponent hits `player`'s pawn standing at `step` with their next throw. */
export function danger(state: GameState, player: number, step: number): number {
  const square = squareAt(state.seats[player]!, step);
  if (SAFE_SQUARES.has(square)) return 0;
  let risk = 0;
  state.pawns.forEach((steps, other) => {
    if (other === player) return;
    for (const [value, chance] of ODDS) {
      const reached = steps.some((s) => {
        const to = destination(s, value, state.hasHit[other]!);
        return to !== null && squareAt(state.seats[other]!, to) === square;
      });
      if (reached) risk += chance;
    }
  });
  return Math.min(1, risk);
}

/** The phone's pawn for the current throw: hit first, then get home, then stay out of reach. */
export function choosePawn(state: GameState): number | null {
  if (state.phase !== "move" || !state.shells) return null;
  const { turn } = state;
  const value = throwValue(state.shells);
  const hasHit = state.hasHit[turn]!;
  let best: number | null = null;
  let bestScore = -Infinity;
  for (const pawn of movablePawns(state, value)) {
    const from = state.pawns[turn]![pawn]!;
    const to = destination(from, value, hasHit)!;
    const hits = pawnsHitAt(state, turn, to);
    const lost = hits.reduce((sum, [p, i]) => sum + state.pawns[p]![i]!, 0);
    let score = to - from;
    if (hits.length > 0) score += 40 + lost + (hasHit ? 0 : 40);
    if (to === HOME_STEP) score += 30;
    if (from < OUTER_LENGTH && to >= OUTER_LENGTH) score += 8;
    score += danger(state, turn, from) * (from + 6) - danger(state, turn, to) * (to + 6);
    if (score > bestScore) {
      best = pawn;
      bestScore = score;
    }
  }
  return best;
}
