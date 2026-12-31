import type { Engine } from "@/features/online/lib/engine";
import { choosePawn } from "./ai";
import { movePawn, newGame, randomShells, throwShells, type GameState } from "./game";
import { moveScenes, throwScenes, type Scene } from "./scenes";

export type ChowkaAction = { kind: "throw" } | { kind: "move"; pawn: number };

export const scenesOf = (before: GameState, action: ChowkaAction, after: GameState): Scene[] =>
  action.kind === "throw" ? throwScenes(before, after) : moveScenes(before, action.pawn, after);

export const CHOWKA: Engine<GameState, ChowkaAction> = {
  sizes: [2, 3, 4],
  swaps: false,
  create: newGame,
  turn: (game) => (game.phase === "over" ? null : game.turn),
  parse: (raw) => {
    const { kind, pawn } = (raw ?? {}) as Record<string, unknown>;
    if (kind === "throw") return { kind };
    return kind === "move" && Number.isInteger(pawn) && (pawn as number) >= 0 && (pawn as number) < 4 ? { kind, pawn: pawn as number } : null;
  },
  play: (game, action, random) => {
    if (action.kind === "move") return game.phase === "move" ? movePawn(game, action.pawn) : game;
    return game.phase === "throw" ? throwShells(game, randomShells(random)) : game;
  },
  showMs: (before, action, after) => scenesOf(before, action, after).reduce((sum, scene) => sum + scene.ms, 0),
  auto: (game) => (game.phase === "throw" ? { kind: "throw" } : { kind: "move", pawn: choosePawn(game) ?? 0 }),
};
