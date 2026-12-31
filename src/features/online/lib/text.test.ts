import { describe, expect, it } from "vitest";
import { limitEnds } from "./text";

describe("when the free day begins again", () => {
  it("is the next midnight UTC on this clock", () => {
    const now = new Date("2026-12-31T16:00:00Z");
    const local = new Date("2027-01-01T00:00:00Z");
    const minutes = String(local.getMinutes()).padStart(2, "0");
    expect(limitEnds("kn", now)).toContain(`${local.getHours() % 12 || 12}:${minutes}`);
    expect(limitEnds("en", now)).toContain(`:${minutes}`);
  });
});
