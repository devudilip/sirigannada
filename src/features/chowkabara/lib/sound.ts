import { click, hitSound, tone, winSound, withSound } from "@/features/games/lib/sound";
import type { Scene } from "./scenes";

export function playScene({ kind }: Scene): void {
  withSound((ctx, now) => {
    if (kind === "toss") {
      // Shells rattling in the hands, then four landing one after another.
      for (let i = 0; i < 9; i++) click(ctx, now + i * 0.05 + Math.random() * 0.03, 2600 + Math.random() * 1800, 0.5, 0.035);
      [0.58, 0.66, 0.71, 0.8].forEach((at) => click(ctx, now + at, 1500 + Math.random() * 900, 1.4, 0.07));
    } else if (kind === "step") {
      click(ctx, now, 900, 0.7, 0.04);
    } else if (kind === "hit") {
      hitSound(ctx, now);
    } else if (kind === "back") {
      tone(ctx, now, 520, 180, 0.15, 0.45);
    } else if (kind === "home") {
      winSound(ctx, now);
    }
  });
}
