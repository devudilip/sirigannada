import { describe, expect, it } from "vitest";
import { caption } from "./captions";
import { applyMove, newGame, type GameState, type Move } from "./game";
import { HULI } from "./online";
import { moveScenes } from "./scenes";

const place = (to: number): Move => ({ from: null, to, over: null });
/** A goat on 9, just below the tiger on 3, with 15 empty behind it. */
const threatened = applyMove(newGame(), place(9));
const capture: Move = { from: 3, to: 15, over: 9 };

describe("moveScenes", () => {
  it("sets a goat down", () => {
    const [scene, ...rest] = moveScenes(newGame(), place(9));
    expect(rest).toEqual([]);
    expect(scene).toMatchObject({ kind: "place", by: "goats", toPlace: 14 });
    expect(scene!.cells[9]).toBeNull();
  });

  it("shows the goat still standing during the leap, then taken", () => {
    const [leap, caught] = moveScenes(threatened, capture);
    expect(leap).toMatchObject({ kind: "leap", by: "tigers", captured: 0 });
    expect([leap!.cells[3], leap!.cells[9], leap!.cells[15]]).toEqual([null, "g", null]);
    expect(caught).toMatchObject({ kind: "caught", captured: 1 });
    expect([caught!.cells[3], caught!.cells[9], caught!.cells[15]]).toEqual([null, null, "t"]);
  });

  it("plays nothing for a move that is not allowed", () => expect(moveScenes(newGame(), place(0))).toEqual([]));

  it("tells of a win only once the last piece has landed", () => {
    const scenes = moveScenes({ ...threatened, captured: 5 }, capture);
    expect(scenes.map((s) => s.outcome)).toEqual([null, "tigers"]);
  });

  it("tells the server how long phones are busy", () => {
    expect(HULI.showMs(threatened, capture, applyMove(threatened, capture))).toBe(moveScenes(threatened, capture).reduce((sum, s) => sum + s.ms, 0));
  });
});

describe("caption", () => {
  const goats = { you: "goats", phone: false } as const;
  const tigers = { you: "tigers", phone: false } as const;
  const taken: GameState = applyMove(threatened, capture);

  it("tells each player whose turn it is", () => {
    expect(caption("en", goats, threatened, null, false)).toEqual({ headline: "Tigers to play", detail: "Wait for your friend to play." });
    expect(caption("en", tigers, threatened, null, true)).toMatchObject({ headline: "Your turn", detail: "Tap a piece, then its new place." });
    expect(caption("en", { you: "goats", phone: true }, threatened, null, false)).toEqual({ headline: "The phone is playing…", detail: "" });
  });

  it("tells both players that a goat was taken, during and after", () => {
    const caught = moveScenes(threatened, capture)[1]!;
    for (const cast of [goats, tigers]) {
      expect(caption("en", cast, taken, caught, false).detail).toBe("The tiger took a goat!");
      expect(caption("en", cast, taken, null, false).detail).toBe("The tiger took a goat!");
    }
    expect(caption("en", tigers, taken, caught, false).headline).toBe("You moved");
    expect(caption("en", goats, taken, caught, false).headline).toBe("The tigers moved");
    expect(caption("en", goats, taken, null, true).headline).toBe("Your turn");
  });
});
