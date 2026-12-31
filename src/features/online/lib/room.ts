import { ENGINES } from "./engines";
import { AWAY_MS, IDLE_MS, type Capacity, type ClientMessage, type GameKind, type OpenRequest, type PlayMessage, type RoomView } from "./protocol";

/**
 * The rules of an online room, with no networking in them: every function takes a room and returns a
 * new one. The server (`apps/game-rooms`) stores the result and sends it out.
 */
export interface Seat {
  token: string;
  /** Last time this player was known to be connected. */
  seenAt: number;
  auto: boolean;
  left: boolean;
}

export interface Room {
  version: 1;
  kind: GameKind;
  capacity: Capacity;
  /** The opener goes last when the first game begins. */
  openerLast: boolean;
  /** In turn order once a game has begun; in the waiting room, in order of arrival. */
  seats: readonly Seat[];
  game: unknown;
  seq: number;
  round: number;
  /** When the last action was played, or the game began. */
  playedAt: number;
  /** How long players' phones need to show it. */
  showMs: number;
  /** Last sign of life; the room is deleted a day after it. */
  touchedAt: number;
}

export const ROOM_LIFE_MS = 24 * 60 * 60 * 1000;
/** A pause before the server plays, so people can see whose turn it is. */
const AUTO_PAUSE_MS = 900;
/** In the waiting room, a guest gone this long gives up the seat if someone else wants it. */
const LOBBY_AWAY_MS = 60_000;

/** Whether a seat's player is connected now. */
export type Presence = (token: string) => boolean;

const newSeat = (token: string, now: number): Seat => ({ token, seenAt: now, auto: false, left: false });

export function createRoom({ kind, players, token, last }: OpenRequest, now: number): Room {
  return { version: 1, kind, capacity: players, openerLast: last, seats: [newSeat(token, now)], game: null, seq: 0, round: 0, playedAt: now, showMs: 0, touchedAt: now };
}

export const seatOf = (room: Room, token: string | null) => room.seats.findIndex((s) => s.token === token);

/** Seat to act, or null in the waiting room and after the game. */
export const turnOf = (room: Room) => (room.game === null ? null : ENGINES[room.kind].turn(room.game));

const patchSeat = (room: Room, index: number, patch: Partial<Seat>): Room => ({ ...room, seats: room.seats.map((s, i) => (i === index ? { ...s, ...patch } : s)) });

const awayFor = (seat: Seat, present: Presence, now: number) => (present(seat.token) ? 0 : now - seat.seenAt);

function begin(room: Room, now: number): Room {
  const [opener, ...rest] = room.seats;
  const seats = room.openerLast && opener ? [...rest, opener] : room.seats;
  return { ...room, seats, openerLast: false, game: ENGINES[room.kind].create(seats.length as Capacity), round: room.round + 1, playedAt: now, showMs: 0, touchedAt: now };
}

/** Take a seat, or return to one's own. Null when there is no room. The game begins when every seat is taken. */
export function join(room: Room, token: string, present: Presence, now: number): Room | null {
  const mine = seatOf(room, token);
  if (mine >= 0) return { ...patchSeat(room, mine, { seenAt: now, auto: false, left: false }), touchedAt: now };
  if (room.game !== null) return null;
  let seats = room.seats;
  if (seats.length >= room.capacity) {
    // Someone may have opened the link twice, in two browsers. The opener's own seat is never given away.
    const stale = seats.findIndex((s, i) => i > 0 && awayFor(s, present, now) >= LOBBY_AWAY_MS);
    if (stale < 0) return null;
    seats = seats.filter((_, i) => i !== stale);
  }
  const joined: Room = { ...room, seats: [...seats, newSeat(token, now)], touchedAt: now };
  return joined.seats.length === room.capacity ? begin(joined, now) : joined;
}

export interface Played {
  room: Room;
  play: PlayMessage;
}

const trimmed = (room: Room) => (room.game === null ? null : (ENGINES[room.kind].trim?.(room.game) ?? room.game));

function doAction(room: Room, action: unknown, random: () => number, now: number): Played | null {
  const engine = ENGINES[room.kind];
  const parsed = engine.parse(action);
  if (parsed === null) return null;
  const before = room.game;
  const after = engine.play(before, parsed, random);
  if (after === before) return null;
  const next: Room = { ...room, game: after, seq: room.seq + 1, playedAt: now, showMs: engine.showMs(before, parsed, after), touchedAt: now };
  return { room: next, play: { t: "play", seq: next.seq, action: parsed, game: trimmed(next) } };
}

/** What a message from a seated player does. Null: nothing (not their turn, out of date, not allowed). */
export function act(room: Room, token: string, message: ClientMessage, random: () => number, present: Presence, now: number): { room: Room; play?: PlayMessage } | null {
  const mine = seatOf(room, token);
  if (mine < 0) return null;
  const turn = turnOf(room);
  const playing = room.game !== null;
  switch (message.t) {
    case "act":
      return turn === mine && message.seq === room.seq ? doAction(patchSeat(room, mine, { auto: false, left: false }), message.action, random, now) : null;
    case "start":
      return !playing && mine === 0 && room.seats.length >= 2 ? { room: begin(room, now) } : null;
    case "nudge": {
      if (turn === null || turn === mine) return null;
      const seat = room.seats[turn]!;
      const quiet = awayFor(seat, present, now) >= AWAY_MS || now - room.playedAt - room.showMs >= IDLE_MS;
      return quiet && !seat.auto ? { room: { ...patchSeat(room, turn, { auto: true }), touchedAt: now } } : null;
    }
    case "leave":
      if (playing) return { room: { ...patchSeat(room, mine, { auto: true, left: true }), touchedAt: now } };
      return { room: { ...room, seats: room.seats.filter((_, i) => i !== mine), touchedAt: now } };
    case "rematch": {
      if (!playing || turn !== null) return null;
      // Whoever has left makes way; with one player remaining, the link can bring in someone new.
      const seats = room.seats.filter((s) => !s.left).map((s) => ({ ...s, auto: false }));
      const next: Room = { ...room, seats: ENGINES[room.kind].swaps ? seats.reverse() : seats, game: null, round: room.round + 1, touchedAt: now };
      return { room: seats.length >= 2 ? begin(next, now) : next };
    }
    case "join":
    case "look":
      return null;
  }
}

/** When the server should play for the player in turn, or null if a person is to play. */
export function autoAt(room: Room): number | null {
  const turn = turnOf(room);
  if (turn === null || !room.seats[turn]?.auto) return null;
  return room.playedAt + room.showMs + AUTO_PAUSE_MS;
}

export function autoPlay(room: Room, random: () => number, now: number): Played | null {
  return autoAt(room) === null ? null : doAction(room, ENGINES[room.kind].auto(room.game), random, now);
}

export function view(room: Room, token: string | null, present: Presence): RoomView {
  const you = seatOf(room, token);
  return {
    t: "room",
    kind: room.kind,
    seq: room.seq,
    round: room.round,
    capacity: room.capacity,
    seats: room.seats.map((s) => ({ here: present(s.token), auto: s.auto, left: s.left })),
    you: you < 0 ? null : you,
    opener: you === 0 && room.game === null,
    game: trimmed(room),
  };
}

export const markSeen = (room: Room, token: string, now: number): Room => {
  const index = seatOf(room, token);
  return index < 0 ? room : patchSeat(room, index, { seenAt: now });
};
