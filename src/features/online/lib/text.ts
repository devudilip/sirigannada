import type { Locale } from "@/lib/types";

/** Words of the online screens, shared by the games that have them. Kept out of `strings`, which every page loads. */
export const TEXT = {
  online: { kn: "ದೂರದ ಗೆಳೆಯರ ಜೊತೆ ಆನ್‌ಲೈನ್", en: "Online with friends" },
  onlineSub: { kn: "ಕೊಂಡಿ ಕಳುಹಿಸಿ, ಅವರವರ ಫೋನ್‌ನಲ್ಲಿ ಜೊತೆಯಾಗಿ ಆಡಿ. ಖಾತೆ ಬೇಡ.", en: "Send a link and play together, each on your own phone. No account." },
  openRoom: { kn: "ಆಟದ ಕೊಂಡಿ ಮಾಡಿ", en: "Make a game link" },
  resume: { kn: "ಹಿಂದಿನ ಆಟಕ್ಕೆ ಮರಳಿ", en: "Go back to your last game" },
  opening: { kn: "ಕೊಂಡಿ ತಯಾರಾಗುತ್ತಿದೆ…", en: "Making the link…" },
  openFailed: { kn: "ಕೊಂಡಿ ಮಾಡಲಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ನೋಡಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", en: "Could not make a link. Check your internet connection and try again." },
  privacyNote: { kn: "ಆಟದ ನಡೆಗಳು ಮಾತ್ರ ಸರ್ವರ್‌ಗೆ ಹೋಗುತ್ತವೆ. ಒಂದು ದಿನ ಆಡದಿದ್ದರೆ ಅಳಿಯುತ್ತವೆ.", en: "Only the moves of the game go to our server. They are deleted after a day without play." },
  invite: { kn: "ಈ ಕೊಂಡಿಯನ್ನು ಗೆಳೆಯರಿಗೆ ಕಳುಹಿಸಿ. ಎಲ್ಲರೂ ಸೇರಿದ ಕೂಡಲೇ ಆಟ ಶುರು.", en: "Send this link to your friends. The game starts as soon as everyone has joined." },
  share: { kn: "ಕೊಂಡಿ ಕಳುಹಿಸಿ", en: "Send the link" },
  shareText: { kn: "ಬನ್ನಿ, ಜೊತೆಯಾಗಿ {game} ಆಡೋಣ!", en: "Come and play {game} with me!" },
  copy: { kn: "ಕೊಂಡಿ ನಕಲಿಸಿ", en: "Copy the link" },
  copied: { kn: "ನಕಲಾಯಿತು", en: "Copied" },
  joinedCount: { kn: "{total} ಜನರಲ್ಲಿ {n} ಮಂದಿ ಸೇರಿದ್ದಾರೆ", en: "{n} of {total} have joined" },
  seatEmpty: { kn: "ಇನ್ನೂ ಸೇರಿಲ್ಲ", en: "Not here yet" },
  seatYou: { kn: "ಆಟಗಾರ {n} · ನೀವು", en: "Player {n} · you" },
  startNow: { kn: "ಇಷ್ಟೇ ಜನ ಆಡೋಣ", en: "Start with those here" },
  join: { kn: "ಆಟಕ್ಕೆ ಸೇರಿ", en: "Join the game" },
  joinSub: { kn: "ಗೆಳೆಯರು ನಿಮ್ಮನ್ನು ಜೊತೆಯಾಗಿ ಆಡಲು ಕರೆದಿದ್ದಾರೆ: {game}.", en: "A friend has invited you to a game of {game}." },
  leave: { kn: "ಆಟ ಬಿಡಿ", en: "Leave the game" },
  leaveSure: { kn: "ನೀವು ಬಿಟ್ಟರೆ ನಿಮ್ಮ ಬದಲು ಫೋನ್ ಆಡುತ್ತದೆ. ಬಿಡಬೇಕೇ?", en: "If you leave, the phone will play for you. Leave?" },
  stay: { kn: "ಇಲ್ಲ, ಆಡುತ್ತೇನೆ", en: "No, keep playing" },
  connecting: { kn: "ಸಂಪರ್ಕಿಸುತ್ತಿದೆ…", en: "Connecting…" },
  reconnecting: { kn: "ಸಂಪರ್ಕ ಕಡಿದಿದೆ. ಮತ್ತೆ ಸಂಪರ್ಕಿಸುತ್ತಿದೆ…", en: "Connection lost. Reconnecting…" },
  gone: { kn: "ಈ ಆಟ ಈಗ ಇಲ್ಲ. ಒಂದು ದಿನ ಆಡದ ಆಟಗಳು ಅಳಿಯುತ್ತವೆ.", en: "This game is no longer here. Games are deleted after a day without play." },
  full: { kn: "ಈ ಆಟದಲ್ಲಿ ಜಾಗ ಖಾಲಿ ಇಲ್ಲ.", en: "This game is full." },
  watching: { kn: "ಆಟ ಶುರುವಾಗಿದೆ. ನೀವು ನೋಡುತ್ತಿದ್ದೀರಿ.", en: "The game has begun. You are watching." },
  newRoom: { kn: "ಹೊಸ ಕೊಂಡಿ ಮಾಡಿ", en: "Make a new link" },
  away: { kn: "{name}: ಸಂಪರ್ಕದಲ್ಲಿಲ್ಲ.", en: "{name} is not connected." },
  slow: { kn: "{name}: ಇನ್ನೂ ಆಡಿಲ್ಲ.", en: "{name} has not played yet." },
  cover: { kn: "ಅವರ ಬದಲು ಫೋನ್ ಆಡಲಿ", en: "Let the phone play for them" },
  covered: { kn: "{names}: ಬದಲಿಗೆ ಫೋನ್ ಆಡುತ್ತಿದೆ. ಅವರು ಮರಳಿದಾಗ ಮುಂದುವರಿಸಬಹುದು.", en: "The phone is playing for {names}. They can take over again when they return." },
  again: { kn: "ಇನ್ನೊಂದು ಆಟ", en: "Play again" },
  friend: { kn: "ಗೆಳೆಯರು", en: "Friend" },
  you: { kn: "ನೀವು", en: "You" },
  playerN: { kn: "ಆಟಗಾರ {n}", en: "Player {n}" },
  limitTitle: { kn: "ಇವತ್ತು ತುಂಬಾ ಜನ ಆಡಿದ್ದಾರೆ!", en: "So many people played today!" },
  limitBody: {
    kn: "ಆನ್‌ಲೈನ್ ಆಟಕ್ಕೆ ನಾವು ಉಚಿತ ಸರ್ವರ್ ಬಳಸುತ್ತೇವೆ. ಅದಕ್ಕೆ ದಿನಕ್ಕೊಂದು ಮಿತಿ ಇದೆ, ಇಂದಿನ ಮಿತಿ ಮುಗಿದಿದೆ. {time}ಕ್ಕೆ ಆನ್‌ಲೈನ್ ಆಟ ಮತ್ತೆ ಶುರುವಾಗುತ್ತದೆ.",
    en: "Online games run on a free server plan with a daily limit, and today's is used up. Online play opens again at {time}.",
  },
  unwellTitle: { kn: "ಆನ್‌ಲೈನ್ ಆಟ ಈಗ ಸಿಗುತ್ತಿಲ್ಲ", en: "Online play is not available right now" },
  unwellBody: {
    kn: "ನಾವು ಉಚಿತ ಸರ್ವರ್ ಬಳಸುತ್ತೇವೆ, ಅದಕ್ಕೆ ದಿನದ ಮಿತಿ ಇದೆ. ತುಂಬಾ ಜನ ಆಡಿ ಇಂದಿನ ಮಿತಿ ಮುಗಿದಿರಬಹುದು. ಹಾಗಿದ್ದರೆ {time}ಕ್ಕೆ ಮತ್ತೆ ಶುರುವಾಗುತ್ತದೆ.",
    en: "We use a free server plan with a daily limit. So many people may have played that today's is used up. If so, online play opens again at {time}.",
  },
  limitKept: { kn: "ನಿಮ್ಮ ಆಟ ಉಳಿದಿದೆ. ಆಗ ಇದೇ ಕೊಂಡಿಯಿಂದ ಮುಂದುವರಿಸಿ.", en: "Your game is kept. Carry on then from this same link." },
  playHere: { kn: "ಅಲ್ಲಿಯವರೆಗೆ ಒಂದೇ ಫೋನ್‌ನಲ್ಲಿ ಆಡಿ", en: "Play on one phone until then" },
} as const satisfies Record<string, Record<Locale, string>>;

export type TextKey = keyof typeof TEXT;

export function text(locale: Locale, key: TextKey, vars: Record<string, string | number> = {}): string {
  return TEXT[key][locale].replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ""));
}

/** When the free plan's day begins again (midnight UTC), on this phone's clock. */
export function limitEnds(locale: Locale, now = new Date()): string {
  const midnight = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  if (locale === "en") return midnight.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  const hour = midnight.getHours();
  const part = hour < 4 || hour >= 20 ? "ರಾತ್ರಿ" : hour < 12 ? "ಬೆಳಿಗ್ಗೆ" : hour < 16 ? "ಮಧ್ಯಾಹ್ನ" : "ಸಂಜೆ";
  return `${part} ${hour % 12 || 12}:${String(midnight.getMinutes()).padStart(2, "0")}`;
}
