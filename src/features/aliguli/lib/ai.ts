import { legalPits, play, type GameState } from "./game";

export type Level = "easy" | "medium" | "hard";
export const LEVELS: readonly Level[] = ["easy", "medium", "hard"];

/** Turns looked ahead. The easy phone also picks at random now and then. */
const DEPTH: Record<Level, number> = { easy: 1, medium: 2, hard: 6 };
const EASY_RANDOM_SHARE = 0.5;

/** Alpha-beta search: seeds won minus seeds lost, from the side of the player to move. */
function search(state: GameState, depth: number, alpha: number, beta: number): number {
  const me = state.turn;
  if (depth === 0 || state.outcome !== null) return state.won[me] - state.won[me === 0 ? 1 : 0];
  let best = -Infinity;
  for (const pit of legalPits(state.pits, me)) {
    best = Math.max(best, -search(play(state, pit), depth - 1, -beta, -Math.max(alpha, best)));
    if (best >= beta) break;
  }
  return best;
}

/** The phone's pit, or null when the game is over. `random` is injectable so tests are repeatable. */
export function choosePit(state: GameState, level: Level, random: () => number = Math.random): number | null {
  if (state.outcome !== null) return null;
  const pits = legalPits(state.pits, state.turn);
  const pick = (from: readonly number[]) => from[Math.floor(random() * from.length)] ?? null;
  if (level === "easy" && random() < EASY_RANDOM_SHARE) return pick(pits);
  let best: number[] = [];
  let bestScore = -Infinity;
  for (const pit of pits) {
    // One below the best so far, so equal pits are still scored exactly and can share the pick.
    const score = -search(play(state, pit), DEPTH[level] - 1, -Infinity, -(bestScore - 1));
    if (score > bestScore) {
      best = [pit];
      bestScore = score;
    } else if (score === bestScore) best.push(pit);
  }
  return pick(best);
}
