import type { Capacity } from "./protocol";

/**
 * What the room server needs to know about a game. Seats are numbered in turn order from 0. Each game
 * describes itself in its own `lib/online.ts`; `engines.ts` lists them for the server.
 */
export interface Engine<G, A> {
  sizes: readonly Capacity[];
  /** Players change places for the next game, where starting or the side played matters. */
  swaps: boolean;
  create(players: Capacity): G;
  /** Seat to act, or null once the game is over. */
  turn(game: G): number | null;
  /** Reads an action from a client, or null if it is not a well-formed one. */
  parse(action: unknown): A | null;
  /** An action that is not allowed gives back the same `game` object. */
  play(game: G, action: A, random: () => number): G;
  /** How long a phone takes to show this action. */
  showMs(before: G, action: A, after: G): number;
  /** The action for a player who is being covered. */
  auto(game: G): A;
  /** Leaves out what players' phones have no use for. */
  trim?(game: G): G;
}
