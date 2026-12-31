import type { PlayMessage, RoomView } from "./protocol";

/** What one player's screen shows: the room, the game as played back so far, and what is still to be shown. */
export interface Table<G = unknown, A = unknown> {
  room: RoomView<G>;
  /** The game after the last action that has been shown (or is being shown now). */
  game: G | null;
  /** Number of that action. */
  shown: number;
  queue: readonly PlayMessage<G, A>[];
  /** Goes up whenever the screen skips to another position: whatever was being played back is void. */
  jumps: number;
}

/** Further behind than this, catching up move by move would take too long: go straight to the present. */
const MAX_BEHIND = 4;

const jump = <G, A>(room: RoomView<G>, from: Table<G, A> | null): Table<G, A> => ({ room, game: room.game, shown: room.seq, queue: [], jumps: (from?.jumps ?? 0) + 1 });

const newest = ({ shown, queue }: Table) => queue.at(-1)?.seq ?? shown;

/** A room message. It repeats the whole game, so anything missed while away is made good here. */
export function receiveRoom<G, A>(table: Table<G, A> | null, room: RoomView<G>): Table<G, A> {
  // A new game starts without an action, so its `seq` is that of the last one's end: `round` tells them apart.
  return table && room.round === table.room.round && room.seq === newest(table) ? { ...table, room } : jump(room, table);
}

/** An action. Null means one was missed, and the room must be asked for again. */
export function receivePlay<G, A>(table: Table<G, A>, play: PlayMessage<G, A>): Table<G, A> | null {
  const last = newest(table);
  if (play.seq <= last) return table;
  if (play.seq !== last + 1) return null;
  const room = { ...table.room, seq: play.seq, game: play.game };
  return table.queue.length >= MAX_BEHIND ? jump(room, table) : { ...table, room, queue: [...table.queue, play] };
}

/** Take the next action off the queue, with the game as it was before it. */
export function showNext<G, A>(table: Table<G, A>): { table: Table<G, A>; before: G; action: A; after: G } | null {
  const [play, ...queue] = table.queue;
  if (!play || table.game === null) return null;
  return { table: { ...table, game: play.game, shown: play.seq, queue }, before: table.game, action: play.action, after: play.game };
}
