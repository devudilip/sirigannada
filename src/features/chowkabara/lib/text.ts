import type { Locale } from "@/lib/types";

/** Words used only on this page. Kept out of `strings`, which every page loads. */
export const TEXT = {
  // "Whose pawn": names in the possessive.
  ofYou: { kn: "ನಿಮ್ಮ", en: "your" },
  ofPhone: { kn: "ಫೋನ್‌ನ", en: "the phone's" },
  ofPhoneN: { kn: "ಫೋನ್ {n}ರ", en: "Phone {n}'s" },
  ofPlayerN: { kn: "ಆಟಗಾರ {n}ರ", en: "Player {n}'s" },
  throwNow: { kn: "ಕವಡೆ ಹಾಕಿ.", en: "Throw the cowries." },
  yourTurnAgain: { kn: "ಇನ್ನೊಮ್ಮೆ ನಿಮ್ಮ ಸರದಿ", en: "Your turn again" },
  turnAgain: { kn: "{name}: ಇನ್ನೊಮ್ಮೆ ಸರದಿ", en: "{name}: one more turn" },
  tossing: { kn: "ಕವಡೆ ಉರುಳುತ್ತಿದೆ…", en: "The cowries are rolling…" },
  moving: { kn: "ಕಾಯಿ {n} ಮನೆ ನಡೆಯುತ್ತಿದೆ.", en: "Moving {n}." },
  hit: { kn: "ಹೊಡೆತ! {whose} ಕಾಯಿ ಸಿಕ್ಕಿಬಿತ್ತು.", en: "Hit! It landed on {whose} pawn." },
  back: { kn: "{whose} ಕಾಯಿ ಶುರುವಿನ ಮನೆಗೆ ವಾಪಸ್.", en: "Back to the start for {whose} pawn." },
  lastHit: { kn: "{name}: ಕಾಯಿ ಹೊಡೆದಾಯಿತು!", en: "{name} hit a pawn!" },
  draw: { kn: "ಆಟ ಸಮ!", en: "It is a draw!" },
  drawWhy: { kn: "ಯಾರೂ ಕಾಯಿ ಹೊಡೆದಿಲ್ಲ, ಯಾರಿಗೂ ಒಳದಾರಿ ತೆರೆದಿಲ್ಲ.", en: "Nobody hit a pawn, so the inner ring is closed to everyone." },
  shellsOf: { kn: "{name}: ಕವಡೆ", en: "{name}: cowries" },
  shellsValue: { kn: "{name}: {n} ಬಿತ್ತು", en: "{name}: {n}" },
  phoneTurn: { kn: "ಫೋನ್ ಸರದಿ", en: "Phone's turn" },
  wait: { kn: "ತಾಳಿ…", en: "Wait…" },
  pickPawn: { kn: "ಕಾಯಿ ನಡೆಸಿ", en: "Move a pawn" },
  turnOther: { kn: "{name}: ಸರದಿ", en: "{name}'s turn" },
} as const satisfies Record<string, Record<Locale, string>>;

export type TextKey = keyof typeof TEXT;

export function text(locale: Locale, key: TextKey, vars: Record<string, string | number> = {}): string {
  return TEXT[key][locale].replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ""));
}
