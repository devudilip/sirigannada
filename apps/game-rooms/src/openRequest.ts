import { ENGINES } from "../../../src/features/online/lib/engines";
import { GAME_KINDS, isToken, type OpenRequest } from "../../../src/features/online/lib/protocol";

/** Reads the request to open a room, or null if it asks for a game or a number of players we do not have. */
export function readOpenRequest(body: unknown): OpenRequest | null {
  const { kind, players, token, last } = (body ?? {}) as Record<string, unknown>;
  const game = GAME_KINDS.find((k) => k === kind);
  const size = game && ENGINES[game].sizes.find((n) => n === players);
  return game && size && isToken(token) ? { kind: game, players: size, token, last: last === true } : null;
}
