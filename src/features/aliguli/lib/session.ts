import { readStorage, writeStorage } from "@/lib/storage";
import { LEVELS, type Level } from "./ai";
import { PITS, type GameState } from "./game";

export interface Session {
  /** `phone`: the person has the near row (player 0) and the phone the far one. */
  mode: "phone" | "friends";
  level: Level;
  /** Who opens a game against the phone. Friends decide by who takes the near row. */
  first: "me" | "phone";
  /** Null on the setup screen. */
  game: GameState | null;
}

const KEY = "aliguli:1";
export const DEFAULT_SESSION: Session = { mode: "phone", level: "easy", first: "me", game: null };

export function loadSession(): Session {
  const stored = readStorage<Partial<Session> | null>(KEY, null);
  if (!stored || (stored.mode !== "phone" && stored.mode !== "friends") || !LEVELS.includes(stored.level as Level)) return DEFAULT_SESSION;
  const game = stored.game?.pits?.length === PITS && stored.game.won?.length === 2 ? stored.game : null;
  return { mode: stored.mode, level: stored.level as Level, first: stored.first === "phone" ? "phone" : "me", game };
}

export function saveSession(session: Session): void {
  writeStorage(KEY, session);
}
