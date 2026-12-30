import type { Locale } from "./types";

/** Strings added by the UX-06 redesign (GH issue #79) for the home and library screens. */
export const homeStrings = {
  homeWelcome: { kn: "ನಿಮ್ಮ ಕನ್ನಡದ ಜ್ಞಾನಲೋಕ", en: "YOUR HOME FOR KANNADA" },
  homeFeaturedBook: { kn: "ಇಂದಿನ ಓದಿನ ಆಯ್ಕೆ", en: "Today’s reading pick" },
  homeStartReading: { kn: "ಪುಸ್ತಕ ಓದಿ", en: "Open the book" },
  languageSwitchLabel: { kn: "English", en: "ಕನ್ನಡ" },
  homeGamesSub: { kn: "ದಿನದ ಪದ, ಪದಬಂಧ, ಆಡು ಹುಲಿ, ಚೌಕಾಬಾರ.", en: "Daily word and crossword, Goats and Tigers, Chowka Bara." },
  homeLearnDescription: { kn: "ಅಕ್ಷರ ಪರಿಚಯ ಮತ್ತು ಬರವಣಿಗೆ ಅಭ್ಯಾಸ.", en: "Meet the alphabet and practise writing." },
  navDictionaryShort: { kn: "ನಿಘಂಟು", en: "Words" },
  navLibraryShort: { kn: "ಪುಸ್ತಕ", en: "Books" },
  navStoriesShort: { kn: "ಕಥೆ", en: "Stories" },
  navSections: { kn: "ವಿಭಾಗಗಳು", en: "Sections" },
  homeExplore: { kn: "ಇಲ್ಲಿಂದ ಆರಂಭಿಸಿ", en: "What would you like to do?" },
  homeExploreSub: { kn: "ಕನ್ನಡ ಓದಲು, ಕಲಿಯಲು ಮತ್ತು ಬಳಸಲು — ಎಲ್ಲವೂ ಒಂದೇ ಕಡೆ.", en: "Read, learn and use Kannada. Everything has a place." },
  homeDictionarySub: { kn: "ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಪದದ ಅರ್ಥ ಹುಡುಕಿ.", en: "Find meanings in Kannada or English." },
  homeLibrarySub: { kn: "ಕನ್ನಡ ಸಾಹಿತ್ಯ ಮತ್ತು ಇತಿಹಾಸ ಓದಿ.", en: "Explore Kannada classics and history." },
  homeChildrenSub: { kn: "ಚಿತ್ರಕಥೆಗಳು, ಚಿತ್ರಪುಸ್ತಕಗಳು ಮತ್ತು ಕೇಳುವ ಕಥೆಗಳು.", en: "Illustrated tales, picture books and read-alongs." },
  homeToolsSub: { kn: "ಕನ್ನಡ ಟೈಪ್ ಮಾಡಿ, ಲಿಪಿ ಮತ್ತು ಅಂಕೆಗಳನ್ನು ಬದಲಿಸಿ.", en: "Type Kannada, convert text and work with numbers." },
  homeHeroTitle: {
    kn: "ಕನ್ನಡದ ಜೊತೆ, ಪ್ರತಿದಿನ.",
    en: "A little more Kannada, every day.",
  },
  /** Counts are filled from the books manifest and the proverbs file, so they never go stale. */
  homeHeroBody: {
    kn: "ಪದ ಹುಡುಕಿ, {books} ಸಾರ್ವಜನಿಕ ಪುಸ್ತಕಗಳಲ್ಲಿ ಮತ್ತು {proverbs} ಗಾದೆಗಳಲ್ಲಿ ಅದರ ಬಳಕೆ ನೋಡಿ, ಉಳಿಸಿ, ಉಲ್ಲೇಖಿಸಿ. ಖಾತೆ ಬೇಡ. ಆಫ್‌ಲೈನ್ ಕೆಲಸ ಮಾಡುತ್ತದೆ.",
    en: "Find a word, see it used in {books} public-domain books and {proverbs} proverbs, save it, cite it. No account. Works offline.",
  },
  /** Shown until both counts have loaded. */
  homeHeroBodyPlain: {
    kn: "ಪದದ ಅರ್ಥ, ಓದಲು ಪುಸ್ತಕ, ಮಕ್ಕಳಿಗೆ ಕಥೆ. ಕನ್ನಡದ ಜ್ಞಾನಲೋಕಕ್ಕೆ ಸ್ವಾಗತ.",
    en: "A word to discover. A book to read. A story to share. Welcome to your home for Kannada.",
  },
  homeSearchPlaceholder: {
    kn: "ಪದದ ಅರ್ಥ ಹುಡುಕಿ…",
    en: "Find a word’s meaning…",
  },
  homeSearchHelper: {
    kn: "ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್ ಅಥವಾ ಲ್ಯಾಟಿನ್ ಅಕ್ಷರಗಳಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ — mane ಎಂದರೆ ಮನೆ ಸಿಗುತ್ತದೆ.",
    en: "Type Kannada, English, or Latin letters — mane finds ಮನೆ.",
  },
  homeToday: { kn: "ಇಂದು", en: "Today" },
  homeDailyProverb: { kn: "ಇಂದಿನ ಗಾದೆ", en: "Proverb of the day" },
  homeDailyProverbSource: { kn: "ಕನ್ನಡ ವಿಕಿಕೋಟ್ · CC BY-SA 4.0", en: "Kannada Wikiquote · CC BY-SA 4.0" },
  homeAllGames: { kn: "ಎಲ್ಲ ಆಟಗಳು", en: "All games" },
  homeDailyWord: { kn: "ಪದ", en: "Word" },
  homeDailyWordSub: { kn: "ಇಂದಿನ ಪದ", en: "Daily word" },
  homeCrossword: { kn: "ಪದಬಂಧ", en: "Crossword" },
  homeCrosswordSub: { kn: "ಇಂದಿನ ಪದಬಂಧ", en: "Kannada crossword" },
  homePlay: { kn: "ಆಡಿ", en: "Play" },
  homeGuessesResume: { kn: "{n} / {total} · ಮುಂದುವರಿಸಿ", en: "{n} / {total} · Resume" },
  homeDoneSeeAnswer: { kn: "ಮುಗಿದಿದೆ · ಉತ್ತರ ನೋಡಿ", en: "Done · see answer" },
  homeShelfLink: { kn: "ಕಪಾಟು", en: "Shelf" },
  continuePageOf: { kn: "ಪುಟ {n} / {total}", en: "page {n} / {total}" },
  libraryBookCount: { kn: "{n} ಪುಸ್ತಕಗಳು", en: "{n} books" },
  libraryAllOnDevice: { kn: "ಎಲ್ಲವೂ ಸಾಧನದಲ್ಲಿ", en: "all on device" },
  libraryChipAll: { kn: "ಎಲ್ಲ", en: "All" },
  libraryOnDevice: { kn: "ಸಾಧನದಲ್ಲಿದೆ", en: "On device" },
  libraryNotOnDevice: { kn: "ಇನ್ನೂ ಇಳಿಸಿಲ್ಲ", en: "Not downloaded yet" },
  libraryPercentRead: { kn: "{n}% ಓದಿದ್ದೀರಿ", en: "{n}% read" },
} as const satisfies Record<string, Record<Locale, string>>;
