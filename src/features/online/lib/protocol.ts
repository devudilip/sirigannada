/** Messages between the page and the room server (`apps/game-rooms`). Both sides import this file. */

export const GAME_KINDS = ["chowkabara", "aaduhuli", "aliguli"] as const;
export type GameKind = (typeof GAME_KINDS)[number];
export type Capacity = 2 | 3 | 4;

/** No 0/O, 1/I/L: the code may be read out over a phone call. */
export const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const CODE_LENGTH = 6;
export const isCode = (code: string) => code.length === CODE_LENGTH && [...code].every((c) => CODE_ALPHABET.includes(c));
/** A seat key: 32 hex digits, made on the player's device. It proves a returning phone owns its seat. */
export const isToken = (token: unknown): token is string => typeof token === "string" && /^[0-9a-f]{32}$/.test(token);

/** What opens a room. `last`: the opener takes the last seat in turn order instead of the first. */
export interface OpenRequest {
  kind: GameKind;
  players: Capacity;
  token: string;
  last: boolean;
}

export interface SeatView {
  /** Connected right now. */
  here: boolean;
  /** The server is playing for them. */
  auto: boolean;
  /** They pressed Leave. */
  left: boolean;
}

export interface RoomView<G = unknown> {
  t: "room";
  kind: GameKind;
  /** Counts actions over the life of the room. */
  seq: number;
  /** Changes with every new game. */
  round: number;
  capacity: Capacity;
  seats: SeatView[];
  /** The receiver's index in `seats`, or null when only looking. */
  you: number | null;
  /** May press "start with those here". */
  opener: boolean;
  /** Null in the waiting room. */
  game: G | null;
}

/** One action, with the game as it stands afterwards. */
export interface PlayMessage<G = unknown, A = unknown> {
  t: "play";
  seq: number;
  action: A;
  game: G;
}

/** `limit`: the free hosting plan has no more left for today. */
export type Refusal = "full" | "gone" | "refused" | "limit";
export interface ErrorMessage {
  t: "error";
  code: Refusal;
}

export type ServerMessage<G = unknown, A = unknown> = RoomView<G> | PlayMessage<G, A> | ErrorMessage;

export type ClientMessage =
  /** Shows the room to someone who has no seat. The server says nothing until it gets this or `join`. */
  | { t: "look" }
  | { t: "join"; token: string }
  | { t: "start" }
  /** `seq` is the last one the sender has seen; anything older is ignored, so a double tap plays once. */
  | { t: "act"; seq: number; action: unknown }
  /** Ask the server to play for a player who has gone quiet. */
  | { t: "nudge" }
  | { t: "leave" }
  | { t: "rematch" };

/** How long a player may be away, or sit on their turn, before others can have the server play for them. */
export const AWAY_MS = 20_000;
export const IDLE_MS = 60_000;

/** Kept alive by these two words, which the server answers without waking up. */
export const PING = "ping";
export const PONG = "pong";
export const PING_EVERY_MS = 15_000;
/** Close codes: a room that has expired or never was, and a server that has used up its day. */
export const CLOSE_GONE = 4004;
export const CLOSE_LIMIT = 4029;

/** Reads a message from a client, or null if it is anything but a well-formed one. The game reads `action`. */
export function parseClientMessage(raw: unknown): ClientMessage | null {
  if (typeof raw !== "string" || raw.length > 200) return null;
  let m: unknown;
  try {
    m = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof m !== "object" || m === null) return null;
  const { t, token, seq, action } = m as Record<string, unknown>;
  switch (t) {
    case "join":
      return isToken(token) ? { t, token } : null;
    case "look":
    case "start":
    case "nudge":
    case "leave":
    case "rematch":
      return { t };
    case "act":
      return Number.isInteger(seq) ? { t, seq: seq as number, action } : null;
    default:
      return null;
  }
}
