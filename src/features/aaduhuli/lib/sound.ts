import { click, hitSound, tone, winSound, withSound } from "@/features/games/lib/sound";
import type { Scene } from "./scenes";

/** A light tap for a goat, a heavier one for a tiger, a rising note for its leap and a knock for the capture. */
export function playScene({ kind, by, outcome }: Scene): void {
  withSound((ctx, now) => {
    if (kind === "place") click(ctx, now + 0.1, 1100, 1, 0.06);
    else if (kind === "leap") tone(ctx, now, 160, 420, 0.15, 0.55);
    else if (kind === "caught") {
      hitSound(ctx, now);
      tone(ctx, now + 0.25, 520, 180, 0.15, 0.45);
    } else if (by === "goats") click(ctx, now + 0.45, 900, 0.8, 0.05);
    else {
      click(ctx, now + 0.45, 420, 1.6, 0.09);
      tone(ctx, now + 0.45, 150, 90, 0.2, 0.12);
    }
    if (outcome === "goats" || outcome === "tigers") winSound(ctx, now + 0.8);
  });
}
