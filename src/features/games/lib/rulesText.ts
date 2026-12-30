import type { Locale } from "@/lib/types";

/** How a board game is played. Kept with the game rather than in `strings`, which every page loads. */
export interface RulesText {
  steps: readonly Record<Locale, string>[];
  note: Record<Locale, string>;
}
