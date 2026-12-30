import { describe, expect, it } from "vitest";
import { GAMES } from "./catalog";
import { SHELL_PRECACHE_ROUTES } from "@/features/offline/lib/shellManifest";

describe("GAMES", () => {
  it("lists every game under /games", () => {
    expect(GAMES.map((g) => g.href)).toEqual(["/games/word", "/games/padabandha", "/games/aadu-huli", "/games/chowka-bara", "/games/aliguli-mane"]);
  });
  it("pre-caches the hub and the daily games; board games are saved on first open to keep the install small", () => {
    for (const route of ["/games", "/games/word", "/games/padabandha"]) expect(SHELL_PRECACHE_ROUTES).toContain(route);
  });
});
