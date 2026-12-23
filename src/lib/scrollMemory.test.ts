import { describe, expect, it } from "vitest";
import { scrollToRestore } from "./scrollMemory";

describe("scrollToRestore", () => {
  it("never moves a page that has no saved place", () => {
    expect(scrollToRestore(0, false)).toBeNull();
    expect(scrollToRestore(0, true)).toBeNull();
  });
  it("returns to the saved place, unless the reader is already scrolling", () => {
    expect(scrollToRestore(1200, false)).toBe(1200);
    expect(scrollToRestore(1200, true)).toBeNull();
  });
});
