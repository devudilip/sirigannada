import { describe, expect, it } from "vitest";
import { analyticsEnabled } from "./analytics";

describe("analyticsEnabled", () => {
  it("runs on the live host", () => {
    expect(analyticsEnabled("www.sirigannada.in", null)).toBe(true);
    expect(analyticsEnabled("www.sirigannada.in", "0")).toBe(true);
  });
  it("honours Do Not Track", () => {
    expect(analyticsEnabled("www.sirigannada.in", "1")).toBe(false);
  });
  it("skips previews, localhost and other hosts", () => {
    for (const h of ["localhost", "preview-pr-12.sirigannada.pages.dev", "sirigannada.in", "pu.sirigannada.in"]) {
      expect(analyticsEnabled(h, null)).toBe(false);
    }
  });
});
