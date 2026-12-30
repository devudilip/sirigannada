import { readStorage, writeStorage } from "@/lib/storage";
import type { GameState } from "./game";

export type PlayerCount = 2 | 3 | 4;

export interface Session {
  /** `phone`: the person is player one and the phone plays the rest. */
  mode: "phone" | "friends";
  players: PlayerCount;
  /** Null on the setup screen. */
  game: GameState | null;
}

const KEY = "chowkabara:1";
export const DEFAULT_SESSION: Session = { mode: "phone", players: 2, game: null };

export function loadSession(): Session {
  const stored = readStorage<Partial<Session> | null>(KEY, null);
  if (!stored || (stored.mode !== "phone" && stored.mode !== "friends") || ![2, 3, 4].includes(stored.players ?? 0)) return DEFAULT_SESSION;
  const players = stored.players as PlayerCount;
  const game = stored.game?.pawns?.length === players ? stored.game : null;
  return { mode: stored.mode, players, game };
}

export function saveSession(session: Session): void {
  writeStorage(KEY, session);
}
