import { describe, expect, it } from "vitest";
import { caption, localCast, onlineCast } from "./captions";
import { squareAt } from "./board";
import { movePawn, newGame, throwShells, type GameState } from "./game";
import { moveScenes, throwScenes } from "./scenes";

const up = (n: number) => Array.from({ length: 4 }, (_, i) => i < n);
const thrown = (n: number, over: Partial<GameState> = {}) => throwShells({ ...newGame(2), ...over }, up(n));

describe("scenes of a throw", () => {
  it("is just the toss when a pawn can move", () => {
    const before = newGame(2);
    expect(throwScenes(before, throwShells(before, up(2))).map((s) => s.kind)).toEqual(["toss"]);
  });
  it("stays on the thrower's result when the turn is lost, before the next player is shown", () => {
    const before = { ...newGame(2), bigThrows: 2 };
    const after = throwShells(before, up(4));
    expect(after.turn).toBe(1);
    expect(throwScenes(before, after).map((s) => [s.kind, s.by])).toEqual([["toss", 0], ["result", 0]]);
  });
});

describe("scenes of a move", () => {
  it("walks one square at a time, from the outer ring into the inner one", () => {
    const before = thrown(3, { pawns: [[14, 0, 0, 0], [0, 0, 0, 0]], hasHit: [true, false] });
    const scenes = moveScenes(before, 0, movePawn(before, 0));
    expect(scenes.map((s) => s.square)).toEqual([15, 16, 17].map((step) => squareAt(0, step)));
    expect(scenes.every((s) => s.kind === "step")).toBe(true);
  });
  it("shows both pawns on the square at the hit, then the hit pawn back on its start", () => {
    const before = thrown(1, { pawns: [[0, 0, 0, 0], [9, 0, 0, 0]] });
    const scenes = moveScenes(before, 0, movePawn(before, 0));
    expect(scenes.map((s) => s.kind)).toEqual(["step", "hit", "back"]);
    expect(scenes[1]).toMatchObject({ victims: [1], square: squareAt(0, 1) });
    expect(scenes[1]!.pawns).toEqual([[1, 0, 0, 0], [9, 0, 0, 0]]);
    expect(scenes[2]).toMatchObject({ square: squareAt(2, 0), pawns: [[1, 0, 0, 0], [0, 0, 0, 0]] });
  });
  it("ends on the same pawns as the game", () => {
    const before = thrown(1, { pawns: [[23, 0, 0, 0], [0, 0, 0, 0]], hasHit: [true, false] });
    const after = movePawn(before, 0);
    expect(moveScenes(before, 0, after).at(-1)).toMatchObject({ kind: "home", pawns: after.pawns });
  });
});

describe("captions", () => {
  it("says why a game is a draw", () => {
    const before = thrown(1, { pawns: [[14, 15, 15, 15], [15, 15, 15, 15]] });
    expect(caption("en", localCast("en", "phone", 2), movePawn(before, 0), null)).toMatchObject({ headline: "It is a draw!" });
  });
  it("names the owner of the pawn that was hit", () => {
    const before = thrown(1, { pawns: [[0, 0, 0, 0], [9, 0, 0, 0]] });
    const after = movePawn(before, 0);
    const hit = moveScenes(before, 0, after)[1]!;
    expect(caption("en", localCast("en", "phone", 2), after, hit)).toEqual({ headline: "Your turn", detail: "Hit! It landed on the phone's pawn." });
    expect(caption("en", localCast("en", "friends", 2), after, hit).detail).toContain("Player 2's");
    expect(caption("en", localCast("en", "phone", 2), after, null).headline).toBe("Your turn again");
    // Online, the one who was hit sees the same moment from the other side.
    expect(caption("en", onlineCast("en", 1, 2), after, hit)).toEqual({ headline: "Player 1 to play", detail: "Hit! It landed on your pawn." });
  });
  it("says who threw last once the turn has passed", () => {
    const before = thrown(2);
    expect(caption("en", localCast("en", "phone", 2), movePawn(before, 0), null)).toEqual({ headline: "Phone to play", detail: "You threw 2" });
  });
});
