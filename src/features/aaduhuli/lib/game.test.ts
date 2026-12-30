import { describe, expect, it } from "vitest";
import { mulberry32 } from "@/lib/prng";
import { chooseMove } from "./ai";
import { JUMPS, LINES, NEIGHBOURS, POSITIONS, POINT_COUNT } from "./board";
import { CAPTURES_TO_WIN, GOAT_COUNT, applyMove, legalMoves, newGame, tigerMoves, type Cell, type GameState } from "./game";

function position(tigers: number[], goats: number[], over: Partial<GameState> = {}): GameState {
  const cells: Cell[] = Array.from({ length: POINT_COUNT }, (_, i) => (tigers.includes(i) ? "t" : goats.includes(i) ? "g" : null));
  return { ...newGame(), cells, toPlace: 0, turn: "tigers", ...over };
}

describe("board", () => {
  it("has 23 points, each on a line, with symmetric neighbours", () => {
    expect(POSITIONS).toHaveLength(POINT_COUNT);
    expect(new Set(LINES.flat()).size).toBe(POINT_COUNT);
    NEIGHBOURS.forEach((list, a) => list.forEach((b) => expect(NEIGHBOURS[b]).toContain(a)));
  });
  it("joins the apex to the four slants only", () => {
    expect([...NEIGHBOURS[0]!].sort()).toEqual([2, 3, 4, 5]);
    expect(JUMPS[0]!.map((j) => j.to).sort((a, b) => a - b)).toEqual([8, 9, 10, 11]);
  });
  it("draws every line straight", () => {
    for (const line of LINES) {
      const [a, b] = [POSITIONS[line[0]!]!, POSITIONS[line.at(-1)!]!];
      for (const p of line.map((i) => POSITIONS[i]!)) {
        expect(Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x))).toBeLessThan(1e-6);
      }
    }
  });
});

describe("rules", () => {
  it("goats start, and cannot move until all 15 are placed", () => {
    const game = applyMove(newGame(), { from: null, to: 22, over: null });
    expect(game.turn).toBe("tigers");
    expect(game.toPlace).toBe(GOAT_COUNT - 1);
    expect(legalMoves({ ...game, turn: "goats" }).every((m) => m.from === null)).toBe(true);
  });
  it("a tiger jumps one goat along a line into an empty point", () => {
    const next = applyMove(position([0, 1, 6], [3]), { from: 0, to: 9, over: 3 });
    expect(next.captured).toBe(1);
    expect(next.cells[3]).toBeNull();
    expect(next.cells[9]).toBe("t");
  });
  it("a tiger cannot jump two goats in a row, or another tiger", () => {
    const captures = tigerMoves(position([0, 4, 6], [3, 9]).cells).filter((m) => m.over !== null && m.from === 0);
    expect(captures).toEqual([]);
  });
  it("ignores an illegal move", () => {
    const game = position([0, 3, 4], [22]);
    expect(applyMove(game, { from: 0, to: 22, over: null })).toBe(game);
  });
  it("tigers win on the sixth goat", () => {
    const next = applyMove(position([0, 1, 6], [3, 20], { captured: CAPTURES_TO_WIN - 1 }), { from: 0, to: 9, over: 3 });
    expect(next.outcome).toBe("tigers");
  });
  it("goats win when no tiger can move", () => {
    // Tigers in the bottom-left corner; the goat on 21 steps to 20's far side to close the last gap.
    const game = position([1, 7, 13], [2, 3, 8, 9, 14, 20], { turn: "goats" });
    const next = applyMove(game, { from: 20, to: 15, over: null });
    expect(next.outcome).toBe("goats");
  });
  it("a position seen three times is a draw", () => {
    let game = position([0, 3, 4], [22, 19]);
    for (let i = 0; i < 3 && !game.outcome; i++) {
      for (const [from, to] of [[0, 2], [22, 21], [2, 0], [21, 22]] as const) game = applyMove(game, { from, to, over: null });
    }
    expect(game.outcome).toBe("draw");
  });
});

describe("the phone", () => {
  it("takes a free goat", () => {
    const move = chooseMove(position([0, 1, 6], [3, 19, 20, 21]), "medium", mulberry32(1));
    expect(move?.over).not.toBeNull();
  });
  it("closes the trap when one move wins", () => {
    const game = position([1, 7, 13], [2, 3, 8, 9, 14, 20], { turn: "goats" });
    expect(applyMove(game, chooseMove(game, "medium", mulberry32(1))!).outcome).toBe("goats");
  });
  it("finishes whole games with legal moves only", () => {
    const random = mulberry32(7);
    let game = newGame();
    for (let i = 0; i < 400 && !game.outcome; i++) {
      const next = applyMove(game, chooseMove(game, "easy", random)!);
      expect(next).not.toBe(game);
      game = next;
    }
    expect(game.cells.filter((c) => c === "t")).toHaveLength(3);
    expect(game.cells.filter((c) => c === "g").length + game.captured + game.toPlace).toBe(GOAT_COUNT);
  });
});
