import { describe, expect, it } from "vitest";
import { mulberry32 } from "@/lib/prng";
import { choosePawn } from "./ai";
import { CENTRE, HOME_STEP, SIZE, squareAt } from "./board";
import { destination, movePawn, newGame, randomShells, throwShells, throwValue, type GameState } from "./game";

const up = (n: number) => Array.from({ length: 4 }, (_, i) => i < n);
const at = (pawns: number[][], over: Partial<GameState> = {}): GameState => ({ ...newGame(2), pawns, ...over });

describe("board", () => {
  it("every path visits all 25 squares one step at a time and ends in the centre", () => {
    for (const seat of [0, 1, 2, 3] as const) {
      const path = Array.from({ length: HOME_STEP + 1 }, (_, i) => squareAt(seat, i));
      expect(new Set(path).size).toBe(SIZE * SIZE);
      expect(path.at(-1)).toBe(CENTRE);
      path.slice(1).forEach((sq, i) => {
        const prev = path[i]!;
        expect(Math.abs(Math.floor(sq / SIZE) - Math.floor(prev / SIZE)) + Math.abs((sq % SIZE) - (prev % SIZE))).toBe(1);
      });
    }
  });
  it("each home is a quarter lap from the next", () => {
    expect(squareAt(0, 4)).toBe(squareAt(1, 0));
    expect(squareAt(0, 8)).toBe(squareAt(2, 0));
  });
});

describe("throws", () => {
  it("counts mouths up, with none up worth eight", () => {
    expect([1, 2, 3, 4, 0].map((n) => throwValue(up(n)))).toEqual([1, 2, 3, 4, 8]);
  });
  it("a four gives another throw, a two passes the turn", () => {
    expect(movePawn(throwShells(newGame(2), up(4)), 0).turn).toBe(0);
    expect(movePawn(throwShells(newGame(2), up(2)), 0).turn).toBe(1);
  });
  it("the third big throw in a row is lost", () => {
    let game = newGame(2);
    for (const n of [4, 0]) game = movePawn(throwShells(game, up(n)), 0);
    const bust = throwShells(game, up(4));
    expect(bust).toMatchObject({ note: "bust", turn: 1, phase: "throw", bigThrows: 0 });
    expect(bust.pawns).toEqual(game.pawns);
  });
});

describe("moves", () => {
  it("stops just before home until the player has hit someone", () => {
    expect(destination(13, 2, false)).toBe(15);
    expect(destination(14, 2, false)).toBeNull();
    expect(destination(15, 1, false)).toBeNull();
    expect(destination(15, 2, true)).toBe(17);
  });
  it("lets a waiting pawn in as soon as another of the player's pawns hits", () => {
    const before = at([[15, 0, 15, 15], [9, 0, 0, 0]]);
    const hit = movePawn(throwShells(before, up(1)), 1);
    expect(hit.hasHit[0]).toBe(true);
    expect(movePawn(throwShells(hit, up(1)), 0).pawns[0]![0]).toBe(16);
  });
  it("passes a player who waits, and the others play on", () => {
    expect(throwShells(at([[15, 15, 15, 15], [3, 0, 0, 0]]), up(3))).toMatchObject({ note: "noMove", turn: 1, phase: "throw" });
  });
  it("is a draw once every pawn of every player waits", () => {
    const last = throwShells(at([[15, 15, 15, 14], [15, 15, 15, 15]]), up(1));
    expect(movePawn(last, 3)).toMatchObject({ phase: "over", note: "draw" });
    expect(movePawn(throwShells(at([[15, 15, 15, 14], [15, 15, 15, 14]]), up(1)), 3)).toMatchObject({ phase: "throw", turn: 1 });
    expect(movePawn(throwShells(at([[15, 15, 15, 14], [15, 15, 15, 15]], { hasHit: [false, true] }), up(1)), 3).phase).toBe("throw");
  });
  it("passes a throw left over from the old rule instead of freezing", () => {
    const old = at([[14, 15, 15, 15], [0, 0, 0, 0]], { phase: "move", shells: up(3) });
    expect(movePawn(old, 0)).toMatchObject({ phase: "throw", turn: 1, pawns: old.pawns });
    const usable = at([[14, 0, 15, 15], [0, 0, 0, 0]], { phase: "move", shells: up(3) });
    expect(movePawn(usable, 0)).toBe(usable);
  });
  it("needs the exact throw for the centre", () => {
    expect(destination(23, 1, true)).toBe(HOME_STEP);
    expect(destination(23, 2, true)).toBeNull();
  });
  it("a hit sends the pawn home, opens the inner ring and gives a throw", () => {
    // Seat 2's pawn on its step 9 stands on seat 0's step 1.
    const game = movePawn(throwShells(at([[0, 0, 0, 0], [9, 0, 0, 0]]), up(1)), 0);
    expect(game.pawns[1]).toEqual([0, 0, 0, 0]);
    expect(game).toMatchObject({ hasHit: [true, false], note: "hit", turn: 0, phase: "throw" });
  });
  it("nobody is hit on a crossed square", () => {
    const game = movePawn(throwShells(at([[2, 0, 0, 0], [12, 0, 0, 0]]), up(2)), 0);
    expect(game.pawns[1]![0]).toBe(12);
    expect(game.hasHit).toEqual([false, false]);
  });
  it("passes when nothing can move", () => {
    const game = throwShells(at([[23, 24, 24, 24], [0, 0, 0, 0]], { hasHit: [true, false] }), up(3));
    expect(game).toMatchObject({ note: "noMove", turn: 1, phase: "throw" });
  });
  it("ends when the fourth pawn reaches the centre", () => {
    const game = movePawn(throwShells(at([[23, 24, 24, 24], [0, 0, 0, 0]], { hasHit: [true, false] }), up(1)), 0);
    expect(game).toMatchObject({ phase: "over", turn: 0 });
  });
});

describe("the phone", () => {
  it("prefers a hit", () => {
    expect(choosePawn(throwShells(at([[5, 0, 0, 0], [9, 0, 0, 0]]), up(1)))).toBe(1);
  });
  it.each([2, 3, 4] as const)("finishes %i-player games", (players) => {
    for (let seed = 1; seed <= 20; seed++) {
      const random = mulberry32(seed);
      let game = newGame(players);
      let turns = 0;
      while (game.phase !== "over" && turns++ < 5000) {
        game = game.phase === "throw" ? throwShells(game, randomShells(random)) : movePawn(game, choosePawn(game)!);
      }
      expect(game.phase).toBe("over");
    }
  });
});
