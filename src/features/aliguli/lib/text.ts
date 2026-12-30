import type { Locale } from "@/lib/types";

/** Words used only on this page. Kept out of `strings`, which every page loads. */
export const TEXT = {
  first: { kn: "ಮೊದಲು ಯಾರು?", en: "Who starts?" },
  me: { kn: "ನೀವು", en: "You" },
  phone: { kn: "ಫೋನ್", en: "Phone" },
  player: { kn: "ಆಟಗಾರ {n}", en: "Player {n}" },
  turnOf: { kn: "{name}: ಸರದಿ", en: "{name} to play" },
  hint: { kn: "ನಿಮ್ಮ ಸಾಲಿನ ಒಂದು ಗುಳಿ ಮುಟ್ಟಿ.", en: "Tap a pit in your row." },
  hintFar: { kn: "ಮೇಲಿನ ಸಾಲಿನ ಒಂದು ಗುಳಿ ಮುಟ್ಟಿ.", en: "Tap a pit in the top row." },
  hintNear: { kn: "ಕೆಳಗಿನ ಸಾಲಿನ ಒಂದು ಗುಳಿ ಮುಟ್ಟಿ.", en: "Tap a pit in the bottom row." },
  sowing: { kn: "{name}: ಬೀಜ ಹಂಚಿಕೆ", en: "{name}: sowing" },
  hand: { kn: "ಕೈಯಲ್ಲಿ {n}", en: "{n} in hand" },
  empty: { kn: "ಖಾಲಿ ಗುಳಿ ಸಿಕ್ಕಿತು.", en: "An empty pit." },
  took: { kn: "{name}: {n} ಬೀಜ ಸಿಕ್ಕಿತು.", en: "{name}: {n} won." },
  tookNone: { kn: "{name}: ಈ ಸಲ ಬೀಜ ಸಿಗಲಿಲ್ಲ.", en: "{name}: nothing won this turn." },
  skip: { kn: "ಬೇಗ ಮುಗಿಸಿ", en: "Skip" },
  won: { kn: "ಆಟ ಮುಗಿಯಿತು. ಗೆಲುವು: {name}!", en: "Game over. Winner: {name}!" },
  draw: { kn: "ಇಬ್ಬರಿಗೂ 35 ಬೀಜ. ಆಟ ಸಮ.", en: "35 seeds each. It is a draw." },
  leftovers: { kn: "ಹಲಗೆಯಲ್ಲಿ ಉಳಿದ ಬೀಜಗಳು ಆಯಾ ಸಾಲಿನವರಿಗೆ ಸೇರಿವೆ.", en: "Seeds left on the board went to the owner of their row." },
  seeds: { kn: "ಗೆದ್ದ ಬೀಜ: {n}", en: "Seeds won: {n}" },
  board: { kn: "ಅಳಿಗುಳಿ ಮಣೆ", en: "Aliguli Mane board" },
  pit: { kn: "{name}, ಗುಳಿ {n}: {seeds} ಬೀಜ", en: "{name}, pit {n}: {seeds} seeds" },
} as const satisfies Record<string, Record<Locale, string>>;

export type TextKey = keyof typeof TEXT;

export function text(locale: Locale, key: TextKey, vars: Record<string, string | number> = {}): string {
  return TEXT[key][locale].replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ""));
}
