import { describe, expect, it } from "vitest";
import { newGame, throwValue, type GameState } from "@/features/chowkabara/lib/game";
import { mulberry32 } from "@/lib/prng";
import { ENGINES } from "./engines";
import { AWAY_MS, GAME_KINDS, IDLE_MS, isCode, parseClientMessage, type Capacity, type GameKind } from "./protocol";
import { act, autoAt, autoPlay, createRoom, join, markSeen, seatOf, view, type Room } from "./room";

const [A, B, C, D] = ["a", "b", "c", "d"].map((c) => c.repeat(32)) as [string, string, string, string];
const all = () => true;
const without = (...gone: string[]) => (token: string) => !gone.includes(token);
/** Chance that throws `n` shells mouth up. */
const up = (n: number) => { let i = 0; return () => (i++ % 4 < n ? 0 : 0.9); };
const open = (players: Capacity, kind: GameKind = "chowkabara", last = false) => createRoom({ kind, players, token: A, last }, 0);
const chowka = (room: Room) => room.game as GameState;
const started = (kind: GameKind = "chowkabara", last = false): Room => join(open(2, kind, last), B, all, 0)!;

describe("waiting room", () => {
  it("begins by itself when the last seat is taken, with the opener first", () => {
    const two = join(open(3), B, all, 1)!;
    expect(two.game).toBeNull();
    const three = join(two, C, all, 2)!;
    expect(three.game).toMatchObject({ turn: 0, phase: "throw" });
    expect(chowka(three).seats).toHaveLength(3);
    expect(seatOf(three, A)).toBe(0);
  });
  it("lets only the opener start early, and not alone", () => {
    const alone = open(4);
    expect(act(alone, A, { t: "start" }, up(1), all, 1)).toBeNull();
    const two = join(alone, B, all, 1)!;
    expect(act(two, B, { t: "start" }, up(1), all, 1)).toBeNull();
    expect(act(two, A, { t: "start" }, up(1), all, 1)!.room.seats).toHaveLength(2);
  });
  it("gives a returning phone its own seat, never a second one", () => {
    const two = join(open(3), B, all, 1)!;
    expect(join(two, B, all, 2)!.seats).toHaveLength(2);
  });
  it("gives an abandoned guest seat to someone new, but never the opener's", () => {
    const four = { ...open(2), seats: [A, B].map((token) => ({ token, seenAt: 0, auto: false, left: false })) };
    expect(join(four, C, without(B), 59_000)).toBeNull();
    expect(join(four, C, without(A, B), 61_000)!.seats.map((s) => s.token)).toEqual([A, C]);
    expect(join(four, C, without(A), 61_000)).toBeNull();
  });
  it("frees a seat when a guest leaves", () => {
    const two = join(open(3), B, all, 1)!;
    expect(act(two, B, { t: "leave" }, up(1), all, 2)!.room.seats).toHaveLength(1);
  });
  it("turns away a stranger once the game has begun", () => {
    expect(join(started(), C, all, 5)).toBeNull();
  });
});

describe("playing", () => {
  it("takes a throw and a move only from the player in turn", () => {
    const room = started();
    expect(act(room, B, { t: "act", seq: 0, action: { kind: "throw" } }, up(2), all, 1)).toBeNull();
    expect(act(room, D, { t: "act", seq: 0, action: { kind: "throw" } }, up(2), all, 1)).toBeNull();
    const thrown = act(room, A, { t: "act", seq: 0, action: { kind: "throw" } }, up(2), all, 1)!;
    expect(thrown.play).toMatchObject({ seq: 1, action: { kind: "throw" }, game: { phase: "move" } });
    expect(act(thrown.room, B, { t: "act", seq: 1, action: { kind: "move", pawn: 0 } }, up(2), all, 2)).toBeNull();
    expect(act(thrown.room, A, { t: "act", seq: 1, action: { kind: "move", pawn: 0 } }, up(2), all, 2)!.room.game).toMatchObject({ turn: 1 });
  });
  it("ignores a double tap and a throw when a move is due", () => {
    const { room } = act(started(), A, { t: "act", seq: 0, action: { kind: "throw" } }, up(4), all, 1)!;
    expect(act(room, A, { t: "act", seq: 0, action: { kind: "throw" } }, up(4), all, 1)).toBeNull();
    expect(act(room, A, { t: "act", seq: 1, action: { kind: "throw" } }, up(4), all, 1)).toBeNull();
  });
});

describe("a player who goes quiet", () => {
  it("can be covered only after being away or idle long enough", () => {
    const { room } = act(started(), A, { t: "act", seq: 0, action: { kind: "throw" } }, up(2), all, 0)!;
    const waiting = act(room, A, { t: "act", seq: 1, action: { kind: "move", pawn: 0 } }, up(2), all, 0)!.room;
    const gone = markSeen(waiting, B, 1000);
    const nudge = (present: (t: string) => boolean, now: number) => act(gone, A, { t: "nudge" }, up(1), present, now);
    expect(nudge(without(B), 1000 + AWAY_MS - 1)).toBeNull();
    expect(nudge(without(B), 1000 + AWAY_MS)!.room.seats[1]!.auto).toBe(true);
    expect(nudge(all, AWAY_MS * 2)).toBeNull();
    expect(nudge(all, IDLE_MS + waiting.showMs)!.room.seats[1]!.auto).toBe(true);
    expect(act(gone, B, { t: "nudge" }, up(1), all, 999_999)).toBeNull();
  });
  it("is played for after the others have seen the last move, and gets the turn back on return", () => {
    const left = act(started(), A, { t: "leave" }, up(1), all, 10)!.room;
    expect(autoAt(left)).toBeGreaterThan(left.playedAt + left.showMs);
    const played = autoPlay(left, up(2), 2000)!;
    expect(played.play.seq).toBe(1);
    const back = join(played.room, A, all, 3000)!;
    expect(autoAt(back)).toBeNull();
    expect(act(back, A, { t: "act", seq: 1, action: { kind: "move", pawn: 0 } }, up(1), all, 3001)).not.toBeNull();
  });
  it("is not played for when nobody asked", () => {
    expect(autoAt(started())).toBeNull();
    expect(autoPlay(started(), up(1), 1)).toBeNull();
  });
});

describe("another game", () => {
  const over = (room: Room): Room => ({ ...room, game: { ...chowka(room), phase: "over" } });
  it("only once the last one is over", () => {
    expect(act(started(), A, { t: "rematch" }, up(1), all, 1)).toBeNull();
    expect(act(over(started()), B, { t: "rematch" }, up(1), all, 1)!.room.game).toMatchObject({ phase: "throw" });
  });
  it("goes back to waiting when one player is left, and the link still works", () => {
    const room = act(over(started()), B, { t: "leave" }, up(1), all, 1)!.room;
    const waiting = act(room, A, { t: "rematch" }, up(1), all, 2)!.room;
    expect(waiting.game).toBeNull();
    expect(join(waiting, C, all, 3)!.game).not.toBeNull();
  });
});

describe("sides", () => {
  it("lets the opener sit last, and changes places for the next game where that matters", () => {
    const room = started("aaduhuli", true);
    expect(room.seats.map((x) => x.token)).toEqual([B, A]);
    const over = { ...room, game: { ...(room.game as object), outcome: "goats" } };
    const again = act(over, A, { t: "rematch" }, up(1), all, 1)!.room;
    expect(again.seats.map((x) => x.token)).toEqual([A, B]);
    expect(again.round).toBeGreaterThan(room.round);
    expect(act({ ...started(), game: { ...newGame(2), phase: "over" } }, A, { t: "rematch" }, up(1), all, 1)!.room.seats[0]!.token).toBe(A);
  });
});

describe("whole games", () => {
  it.each(GAME_KINDS)("%s: covered moves, wrong messages and absences always reach an end", (kind) => {
    const random = mulberry32(11);
    const engine = ENGINES[kind];
    for (const size of engine.sizes) {
      const tokens = [A, B, C, D].slice(0, size);
      for (let g = 0; g < (kind === "chowkabara" ? 12 : 4); g++) {
        let room = open(size, kind, g % 2 === 1);
        let now = 0;
        let best = { seq: -1, action: null as unknown };
        for (const t of tokens.slice(1)) room = join(room, t, all, now)!;
        for (let i = 0; engine.turn(room.game) !== null; i++) {
          expect(i).toBeLessThan(20_000);
          now += 20_000;
          const token = tokens[Math.floor(random() * size)]!;
          const roll = random();
          const seq = random() < 0.2 ? room.seq - 1 : room.seq;
          const before = room;
          // Worked out once per position: most messages here are refused, and thinking is the slow part.
          if (best.seq !== room.seq) best = { seq: room.seq, action: engine.auto(room.game) };
          const junk = [null, 99, -1, 0.5, "x", {}, { kind: "move", pawn: 9 }, { from: 0, to: 22, over: 1 }, { from: null, to: -5, over: null }][Math.floor(random() * 9)];
          const result =
            roll < 0.02 ? act(room, token, { t: "leave" }, random, all, now)
            : roll < 0.06 ? { room: join(room, token, all, now)! }
            : roll < 0.12 ? act(room, token, { t: "act", seq, action: junk }, random, all, now)
            : roll < 0.8 ? act(room, token, { t: "act", seq, action: best.action }, random, all, now)
            : autoPlay(room, random, now);
          if (!result) continue;
          room = result.room;
          const played = "play" in result && result.play;
          expect(room.seq - before.seq).toBe(played ? 1 : 0);
          if (played) expect(room.showMs).toBeLessThan(30_000);
          if (kind === "chowkabara" && chowka(room).shells) expect([1, 2, 3, 4, 8]).toContain(throwValue(chowka(room).shells!));
        }
        expect(act(room, A, { t: "act", seq: room.seq, action: 0 }, random, all, now)).toBeNull();
      }
    }
  });
});

describe("what is sent", () => {
  it("never contains anyone's seat key", () => {
    const sent = JSON.stringify([view(started(), A, all), act(started(), A, { t: "act", seq: 0, action: { kind: "throw" } }, up(1), all, 1)!.play]);
    for (const token of [A, B]) expect(sent).not.toContain(token);
  });
  it("tells a stranger they have no seat", () => {
    expect(view(started(), null, all).you).toBeNull();
    expect(view(started(), C, all).you).toBeNull();
  });
  it("accepts only well-formed messages", () => {
    for (const bad of ["", "{", "null", "7", "[]", '{"t":"x"}', '{"t":"join","token":"abc"}', '{"t":"act"}', '{"t":"act","seq":"1"}', `{"t":"start","x":"${"y".repeat(300)}"}`]) {
      expect(parseClientMessage(bad)).toBeNull();
    }
    expect(parseClientMessage('{"t":"act","seq":3,"action":2,"extra":1}')).toEqual({ t: "act", seq: 3, action: 2 });
    expect(ENGINES.chowkabara.parse({ kind: "move", pawn: 4 })).toBeNull();
    expect(ENGINES.aliguli.parse("3")).toBeNull();
    expect(ENGINES.aaduhuli.parse({ from: "0", to: 1, over: null })).toBeNull();
    expect(isCode("ABC234")).toBe(true);
    expect(isCode("ABC10O")).toBe(false);
  });
});
