import { describe, expect, it } from "vitest";
import { mulberry32 } from "@/lib/prng";
import { choosePit, type Level } from "./ai";
import { TOTAL_SEEDS, legalPits, newGame, play, sow, type GameState } from "./game";

/** Near row then far row, both in the order seeds travel. */
const board = (near: number[], far: number[]) => [...near, ...far];
const at = (pits: number[], over: Partial<GameState> = {}): GameState => ({ ...newGame(), pits, ...over });
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe("sowing", () => {
  it("drops one seed in each following pit, then lifts the next pit and goes on", () => {
    const { frames, taken, pits } = sow(board([2, 0, 0, 1, 0, 3, 0], [0, 0, 0, 0, 0, 0, 1]), 0);
    // 0 → pits 1, 2; lift 3 → pit 4; next pit 5 has 3 → 6, 7, 8; pit 9 is empty, and so is 10.
    expect(frames.filter((f) => f.kind === "lift").map((f) => f.at)).toEqual([0, 3, 5]);
    expect(frames.filter((f) => f.kind === "drop").map((f) => f.at)).toEqual([1, 2, 4, 6, 7, 8]);
    expect(taken).toBe(0);
    expect(pits).toEqual(board([0, 1, 1, 0, 1, 0, 1], [1, 1, 0, 0, 0, 0, 1]));
  });
  it("captures only the pit after a single empty pit", () => {
    const { taken, pits, frames } = sow(board([1, 0, 0, 6, 0, 0, 0], [0, 0, 0, 4, 0, 0, 0]), 0);
    expect(taken).toBe(6);
    expect(pits).toEqual(board([0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 4, 0, 0, 0]));
    expect(frames.at(-1)).toMatchObject({ kind: "capture", at: 3, taken: 6 });
  });
  it("goes round the corner from the far row to the near row", () => {
    expect(sow(board([0, 0, 5, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 1]), 13).pits[0]).toBe(1);
  });
  it("shows the hand going down to zero and never changes the board it was given", () => {
    const before = newGame().pits;
    const { frames } = sow(before, 0);
    expect(frames.slice(0, 6).map((f) => f.hand)).toEqual([5, 4, 3, 2, 1, 0]);
    expect(before.every((n) => n === 5)).toBe(true);
  });
});

describe("play", () => {
  it("adds the capture to the player's score and passes the turn", () => {
    const state = play(at(board([1, 0, 0, 6, 0, 0, 0], [0, 0, 0, 4, 0, 0, 0])), 0);
    expect(state).toMatchObject({ won: [6, 0], turn: 1, outcome: null });
  });
  it("ignores an empty pit and the other player's pits", () => {
    const state = at(board([1, 0, 0, 0, 0, 0, 0], [4, 0, 0, 0, 0, 0, 0]));
    expect(play(state, 1)).toBe(state);
    expect(play(state, 7)).toBe(state);
  });
  it("ends when a row is empty and gives what is left to the owner of its row", () => {
    const state = play(at(board([0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 4, 0, 0]), { won: [40, 25] }), 6);
    expect(state).toMatchObject({ won: [40, 30], outcome: 0 });
    expect(sum(state.pits)).toBe(0);
  });
  it("calls 35 each a draw", () => {
    expect(play(at(board([0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 4, 0, 0]), { won: [35, 30] }), 6).outcome).toBe("draw");
  });
  it("ends a game whose last seeds keep repeating the same position", () => {
    const start = at(board([1, 0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0]), { won: [40, 28] });
    const again = play(start, 0);
    const key = Object.keys(again.seen)[0]!;
    expect(again.outcome).toBeNull();
    expect(play({ ...start, seen: { [key]: 2 } }, 0)).toMatchObject({ outcome: 0, won: [41, 29] });
  });
});

describe("the phone", () => {
  const match = (levels: readonly [Level, Level], random: () => number) => {
    let game = newGame();
    for (let turns = 0; game.outcome === null; turns++) {
      expect(turns).toBeLessThan(500);
      const pit = choosePit(game, levels[game.turn], random)!;
      expect(legalPits(game.pits, game.turn)).toContain(pit);
      game = play(game, pit);
      expect(sum(game.pits) + sum(game.won)).toBe(TOTAL_SEEDS);
    }
    return game;
  };
  it("finishes every game with all seventy seeds counted", () => {
    const random = mulberry32(3);
    for (let i = 0; i < 60; i++) match(["easy", "easy"], random);
  });
  it("wins more seeds when it is cleverer, even moving second", () => {
    const random = mulberry32(5);
    let margin = 0;
    for (let i = 0; i < 12; i++) {
      const { won } = match(["easy", "hard"], random);
      margin += won[1] - won[0];
    }
    expect(margin / 12).toBeGreaterThan(5);
  });
  it("has nothing to play once the game is over", () => {
    expect(choosePit({ ...newGame(), outcome: 0 }, "hard")).toBeNull();
  });
});
