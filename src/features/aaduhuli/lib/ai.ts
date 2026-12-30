import { NEIGHBOURS } from "./board";
import { CAPTURES_TO_WIN, applyMove, goatMoves, legalMoves, positionKey, tigerMoves, type Cell, type GameState, type Move, type Side } from "./game";

export type Level = "easy" | "medium" | "hard";
export const LEVELS: readonly Level[] = ["easy", "medium", "hard"];

/** Half-moves looked ahead. The easy phone also picks at random now and then. */
const DEPTH: Record<Level, number> = { easy: 1, medium: 3, hard: 5 };
const EASY_RANDOM_SHARE = 0.35;
const WIN = 10_000;
const REPEAT_PENALTY = 40;

interface Node {
  cells: Cell[];
  toPlace: number;
  captured: number;
}

/** Score for the tigers: goats taken, goats under attack, room to move, and tigers already trapped. */
function evaluate({ cells, captured }: Node): number {
  const moves = tigerMoves(cells);
  const threatened = new Set(moves.flatMap((m) => (m.over === null ? [] : [m.over]))).size;
  const mobile = new Set(moves.map((m) => m.from)).size;
  let open = 0;
  cells.forEach((cell, i) => {
    if (cell === "t") open += NEIGHBOURS[i]!.filter((n) => cells[n] === null).length;
  });
  return captured * 200 + threatened * 30 + open * 3 - (3 - mobile) * 60;
}

/** Alpha-beta search; always returns the score from the tigers' point of view. */
function search(node: Node, side: Side, depth: number, alpha: number, beta: number): number {
  if (node.captured >= CAPTURES_TO_WIN) return WIN + depth;
  const moves = side === "tigers" ? tigerMoves(node.cells) : goatMoves(node.cells, node.toPlace);
  if (moves.length === 0) return side === "tigers" ? -WIN - depth : WIN + depth;
  if (depth === 0) return evaluate(node);
  const other: Side = side === "tigers" ? "goats" : "tigers";
  let best = side === "tigers" ? -Infinity : Infinity;
  for (const move of moves) {
    const score = search(play(node, move, side), other, depth - 1, alpha, beta);
    if (side === "tigers") {
      best = Math.max(best, score);
      alpha = Math.max(alpha, best);
    } else {
      best = Math.min(best, score);
      beta = Math.min(beta, best);
    }
    if (beta <= alpha) break;
  }
  return best;
}

function play(node: Node, move: Move, side: Side): Node {
  const cells = [...node.cells];
  cells[move.to] = side === "tigers" ? "t" : "g";
  if (move.from !== null) cells[move.from] = null;
  if (move.over !== null) cells[move.over] = null;
  return { cells, toPlace: node.toPlace - (move.from === null ? 1 : 0), captured: node.captured + (move.over === null ? 0 : 1) };
}

/** The phone's move, or null when the game is over. `random` is injectable so tests are repeatable. */
export function chooseMove(state: GameState, level: Level, random: () => number = Math.random): Move | null {
  if (state.outcome) return null;
  const moves = legalMoves(state);
  if (level === "easy" && random() < EASY_RANDOM_SHARE) return moves[Math.floor(random() * moves.length)] ?? null;
  const sign = state.turn === "tigers" ? 1 : -1;
  const other: Side = state.turn === "tigers" ? "goats" : "tigers";
  const node: Node = { cells: [...state.cells], toPlace: state.toPlace, captured: state.captured };
  let best: Move[] = [];
  let bestScore = -Infinity;
  for (const move of moves) {
    const bound = bestScore - 1;
    const raw = search(play(node, move, state.turn), other, DEPTH[level] - 1, sign === 1 ? bound : -Infinity, sign === 1 ? Infinity : -bound);
    // Walking back into an old position only drags the game towards a draw.
    const repeats = state.seen[positionKey(applyMove(state, move))] ?? 0;
    const score = sign * raw - repeats * REPEAT_PENALTY;
    if (score > bestScore) {
      best = [move];
      bestScore = score;
    } else if (score === bestScore) best.push(move);
  }
  return best[Math.floor(random() * best.length)] ?? null;
}
