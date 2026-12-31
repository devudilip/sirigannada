import { describe, expect, it } from "vitest";
import { newGame, throwShells, type GameState } from "@/features/chowkabara/lib/game";
import type { PlayMessage, RoomView } from "./protocol";
import { receivePlay, receiveRoom, showNext } from "./table";

const game = newGame(2);
const room = (seq: number, g: GameState | null = game, round = 1): RoomView<GameState> => ({ t: "room", kind: "chowkabara", opener: false, round, seq, capacity: 2, seats: [], you: 0, game: g });
const thrown = throwShells(game, [true, true, false, false]);
const play = (seq: number, g: GameState = thrown): PlayMessage<GameState> => ({ t: "play", seq, action: { kind: "throw" }, game: g });

describe("what a player's screen shows", () => {
  it("queues moves and shows them one by one", () => {
    const table = receivePlay(receiveRoom<GameState, unknown>(null, room(0)), play(1))!;
    expect(table).toMatchObject({ shown: 0, game });
    const next = showNext(table)!;
    expect(next.table).toMatchObject({ shown: 1, game: thrown, queue: [] });
    expect(next).toMatchObject({ before: game, after: thrown });
    expect(next.table.jumps).toBe(table.jumps);
    expect(showNext(next.table)).toBeNull();
  });
  it("ignores a repeated move and reports a missing one", () => {
    const table = receivePlay(receiveRoom(null, room(4)), play(5))!;
    expect(receivePlay(table, play(5))).toBe(table);
    expect(receivePlay(table, play(7))).toBeNull();
  });
  it("keeps what is waiting to be shown when only the seats change", () => {
    const table = receivePlay(receiveRoom<GameState, unknown>(null, room(0)), play(1))!;
    const after = receiveRoom(table, room(1, thrown));
    expect(after.queue).toHaveLength(1);
    expect(after.game).toBe(game);
  });
  it("goes straight to the present after an absence or when far behind", () => {
    expect(receiveRoom(receiveRoom<GameState, unknown>(null, room(0)), room(9, thrown)).jumps).toBe(2);
    expect(receiveRoom(receiveRoom<GameState, unknown>(null, room(0)), room(9, thrown))).toMatchObject({ shown: 9, game: thrown, queue: [] });
    let table = receiveRoom<GameState, unknown>(null, room(0));
    for (let seq = 1; seq <= 5; seq++) table = receivePlay(table, play(seq))!;
    expect(table).toMatchObject({ shown: 5, queue: [] });
  });
  it("starts another game although its number is the same", () => {
    const over: GameState = { ...thrown, phase: "over" };
    const fresh = newGame(2);
    expect(receiveRoom(receiveRoom(null, room(9, over)), room(9, fresh, 2)).game).toBe(fresh);
    const lastMoveWaiting = receivePlay(receiveRoom(null, room(8)), play(9, over))!;
    expect(receiveRoom(lastMoveWaiting, room(9, fresh, 2))).toMatchObject({ game: fresh, queue: [] });
    expect(receiveRoom(receiveRoom(null, room(9, over)), room(9, null, 2)).game).toBeNull();
  });
});
