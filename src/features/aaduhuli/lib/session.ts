import { readStorage, writeStorage } from "@/lib/storage";
import { LEVELS, type Level } from "./ai";
import { POINT_COUNT } from "./board";
import type { GameState, Side } from "./game";

/** Who the person plays: one side against the phone, or both sides with a friend. */
export type Mode = Side | "friends";

export interface Session {
  mode: Mode;
  level: Level;
  /** Null on the setup screen. */
  game: GameState | null;
}

const KEY = "aaduhuli:1";
export const DEFAULT_SESSION: Session = { mode: "goats", level: "easy", game: null };

export function loadSession(): Session {
  const stored = readStorage<Partial<Session> | null>(KEY, null);
  if (!stored || !["goats", "tigers", "friends"].includes(stored.mode ?? "") || !LEVELS.includes(stored.level as Level)) return DEFAULT_SESSION;
  const game = stored.game?.cells?.length === POINT_COUNT ? stored.game : null;
  return { mode: stored.mode as Mode, level: stored.level as Level, game };
}

export function saveSession(session: Session): void {
  writeStorage(KEY, session);
}
