/**
 * ಅಳಿಗುಳಿ ಮಣೆ, the plain game (ಸಾದಾ ಆಟ): two rows of seven pits, five seeds in each.
 * Pits are numbered the way seeds travel, anticlockwise: 0–6 is the near row from left to right,
 * 7–13 the far row from right to left.
 */
export const PITS = 14;
export const ROW = 7;
export const SEEDS_PER_PIT = 5;
export const TOTAL_SEEDS = PITS * SEEDS_PER_PIT;
/** The same position this many times ends the game, so a few last seeds cannot chase each other for ever. */
const REPEATS_TO_END = 3;

export type Player = 0 | 1;
export type Outcome = Player | "draw";

export interface GameState {
  pits: readonly number[];
  won: readonly [number, number];
  turn: Player;
  outcome: Outcome | null;
  /** How often each position has come up since the last capture. */
  seen: Readonly<Record<string, number>>;
}

/** One moment of a turn, for the board to play back. */
export interface Frame {
  pits: readonly number[];
  /** Seeds still in the player's hand. */
  hand: number;
  /** The pit just touched. */
  at: number;
  kind: "lift" | "drop" | "empty" | "capture";
  /** Seeds captured in this frame. */
  taken: number;
}

export interface Turn {
  pits: readonly number[];
  taken: number;
  frames: Frame[];
}

export const next = (pit: number) => (pit + 1) % PITS;
export const ownerOf = (pit: number): Player => (pit < ROW ? 0 : 1);

export function newGame(): GameState {
  return { pits: Array.from({ length: PITS }, () => SEEDS_PER_PIT), won: [0, 0], turn: 0, outcome: null, seen: {} };
}

export function legalPits(pits: readonly number[], player: Player): number[] {
  return pits.flatMap((seeds, pit) => (seeds > 0 && ownerOf(pit) === player ? [pit] : []));
}

/**
 * Sow from `start`. When the hand is empty the next pit is lifted and sown in turn. If that pit is
 * empty, the pit after it is captured (ಪತ್ತ) and the turn is over. Some places also take the facing
 * pit; in 30-game trials that let whoever starts win every time, so the single pit is used here.
 */
export function sow(before: readonly number[], start: number): Turn {
  const pits = [...before];
  const frames: Frame[] = [];
  const lifts = new Set<string>();
  const show = (kind: Frame["kind"], at: number, hand: number, taken = 0) => frames.push({ pits: [...pits], hand, at, kind, taken });
  let pit = start;
  while (pits[pit]! > 0) {
    // A sowing that comes back to where it has already been would never end: the turn stops there.
    const key = `${pit}:${pits.join()}`;
    if (lifts.has(key)) return { pits, taken: 0, frames };
    lifts.add(key);
    let hand = pits[pit]!;
    pits[pit] = 0;
    show("lift", pit, hand);
    while (hand > 0) {
      pit = next(pit);
      pits[pit]!++;
      hand--;
      show("drop", pit, hand);
    }
    pit = next(pit);
  }
  show("empty", pit, 0);
  const prize = next(pit);
  // Two empty pits in a row win nothing.
  if (pits[prize] === 0) return { pits, taken: 0, frames };
  const taken = pits[prize]!;
  pits[prize] = 0;
  show("capture", prize, 0, taken);
  return { pits, taken, frames };
}

const positionKey = (pits: readonly number[], turn: Player) => `${turn}:${pits.join()}`;

const rowSum = (pits: readonly number[], player: Player) => pits.reduce((sum, seeds, pit) => (ownerOf(pit) === player ? sum + seeds : sum), 0);

/** The game ends once either row is empty. Seeds still on the board go to the owner of their row. */
export function play(state: GameState, pit: number): GameState {
  if (state.outcome !== null || !legalPits(state.pits, state.turn).includes(pit)) return state;
  const { pits, taken } = sow(state.pits, pit);
  const won: [number, number] = [state.won[0], state.won[1]];
  won[state.turn] += taken;
  const turn: Player = state.turn === 0 ? 1 : 0;
  const key = positionKey(pits, turn);
  const seen = taken > 0 ? {} : { ...state.seen, [key]: (state.seen[key] ?? 0) + 1 };
  const left = [rowSum(pits, 0), rowSum(pits, 1)] as const;
  if (left[0] > 0 && left[1] > 0 && (seen[key] ?? 0) < REPEATS_TO_END) return { pits, won, turn, outcome: null, seen };
  won[0] += left[0];
  won[1] += left[1];
  return { pits: pits.map(() => 0), won, turn, outcome: won[0] === won[1] ? "draw" : won[0] > won[1] ? 0 : 1, seen: {} };
}
