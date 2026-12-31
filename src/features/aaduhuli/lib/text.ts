import type { Locale } from "@/lib/types";

/** Words used only on this game's pages. Kept out of `strings`, which every page loads. */
export const TEXT = {
  youMoved: { kn: "ನೀವು ಆಡಿದಿರಿ", en: "You moved" },
  phoneMoved: { kn: "ಫೋನ್ ಆಡಿತು", en: "The phone moved" },
  goatsMoved: { kn: "ಆಡುಗಳ ನಡೆ", en: "The goats moved" },
  tigersMoved: { kn: "ಹುಲಿಗಳ ನಡೆ", en: "The tigers moved" },
  place: { kn: "ಹೊಸ ಆಡು ಬಂತು.", en: "A new goat." },
  goatWalk: { kn: "ಆಡು ನಡೆಯುತ್ತಿದೆ.", en: "A goat moves." },
  tigerWalk: { kn: "ಹುಲಿ ನಡೆಯುತ್ತಿದೆ.", en: "A tiger moves." },
  leap: { kn: "ಹುಲಿ ಹಾರಿತು!", en: "The tiger leaps!" },
  caught: { kn: "ಹುಲಿ ಆಡನ್ನು ಹಿಡಿಯಿತು!", en: "The tiger took a goat!" },
  wait: { kn: "ಗೆಳೆಯರು ಆಡುವವರೆಗೆ ಕಾಯಿರಿ.", en: "Wait for your friend to play." },
} as const satisfies Record<string, Record<Locale, string>>;

export type TextKey = keyof typeof TEXT;
export const text = (locale: Locale, key: TextKey): string => TEXT[key][locale];
