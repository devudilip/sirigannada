import type { Engine } from "@/features/online/lib/engine";
import { choosePit } from "./ai";
import { newGame, play, sow, type GameState } from "./game";
import { playbackMs } from "./playback";

export const ALIGULI: Engine<GameState, number> = {
  sizes: [2],
  swaps: true,
  create: newGame,
  turn: (game) => (game.outcome === null ? game.turn : null),
  parse: (raw) => (Number.isInteger(raw) ? (raw as number) : null),
  play,
  showMs: (before, pit) => playbackMs(sow(before.pits, pit).frames),
  auto: (game) => choosePit(game, "medium") ?? 0,
  // The list of past positions grows, and only the server needs it.
  trim: (game) => ({ ...game, seen: {} }),
};
