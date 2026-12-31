import type { Locale } from "./types";

/**
 * Strings for the /privacy page (roadmap A-03), also the Play Store privacy policy URL. Keep it
 * true to what the code does: Google Analytics 4 (src/components/GoogleAnalytics.tsx) counts visits
 * and countries, sends the page path only, and sends no custom events. Any change to what the tag
 * sends means changing this page first, and the Play Data safety form before any new Play release.
 */
export const privacyStrings = {
  navPrivacy: { kn: "ಗೌಪ್ಯತೆ", en: "Privacy" },
  privacyTitle: { kn: "ಗೌಪ್ಯತೆ", en: "Privacy" },
  privacySub: {
    kn: "ಖಾತೆ ಇಲ್ಲ, ಜಾಹೀರಾತು ಇಲ್ಲ. ನೀವು ಉಳಿಸಿದ್ದು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಇರುತ್ತದೆ.",
    en: "No account, no ads. What you save stays on your device.",
  },
  privacyWho: {
    kn: "ಸಿರಿಗನ್ನಡ (www.sirigannada.in ಮತ್ತು Google Playನ ಸಿರಿಗನ್ನಡ ಆ್ಯಪ್) ದೇವರಾಜ್ ಕೆ (Devaraj K) ನಿರ್ವಹಿಸುವ ಮುಕ್ತ ಆಕರ ಯೋಜನೆ. ಈ ನೀತಿ ಈ ತಾಣಕ್ಕೆ ಮತ್ತು ಆ ಆ್ಯಪ್‌ಗೆ ಮಾತ್ರ ಅನ್ವಯಿಸುತ್ತದೆ. ಕೊನೆಯ ಪರಿಷ್ಕರಣೆ: 31 ಡಿಸೆಂಬರ್ 2026.",
    en: "Sirigannada (www.sirigannada.in and the Sirigannada app on Google Play) is an open-source project maintained by Devaraj K (ದೇವರಾಜ್ ಕೆ). This policy covers this site and that app only. Last updated: 31 December 2026.",
  },
  privacyDeviceTitle: { kn: "ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಉಳಿಯುವುದು", en: "What stays on your device" },
  privacyDeviceBody: {
    kn: "ಇಷ್ಟದ ಪದಗಳು, ಸಂಗ್ರಹಗಳು, ಟಿಪ್ಪಣಿಗಳು, ಓದಿದ ಜಾಗ, ಆಟದ ಪ್ರಗತಿ (ಕೆಳಗೆ ಹೇಳಿದ ಆನ್‌ಲೈನ್ ಆಟ ಬಿಟ್ಟು), ಆಯ್ಕೆಗಳು ಮತ್ತು ಆಫ್‌ಲೈನ್‌ಗೆ ಇಳಿಸಿದ ಪುಸ್ತಕ-ಕಥೆಗಳು ಈ ಬ್ರೌಸರ್‌ನ ಸಂಗ್ರಹದಲ್ಲಿ ಮಾತ್ರ ಇರುತ್ತವೆ. ಅವು ನಮಗೆ ಅಥವಾ ಬೇರೆ ಯಾರಿಗೂ ಹೋಗುವುದಿಲ್ಲ. ತಾಣದ ದತ್ತಾಂಶ ಅಳಿಸಿದರೆ ಅವೂ ಅಳಿಯುತ್ತವೆ.",
    en: "Starred words, collections, notes, reading position, game progress (except in online games, described below), settings, and books or stories saved for offline live only in this browser's storage on your device. They are never sent to us or anyone else. Clearing the site's data deletes them.",
  },
  privacyContinueTitle: { kn: "ಇನ್ನೊಂದು ಸಾಧನದಲ್ಲಿ ಮುಂದುವರಿಸುವುದು", en: "Continuing on another device" },
  privacyContinueBody: {
    kn: "ಆ ಕೊಂಡಿ ಅಥವಾ QR ನಿಮ್ಮ ಪ್ರಗತಿಯನ್ನು ಕೊಂಡಿಯೊಳಗೇ ಒಯ್ಯುತ್ತದೆ; ಏನೂ ಅಪ್‌ಲೋಡ್ ಆಗುವುದಿಲ್ಲ. ನೀವು ಕೊಂಡಿ ಕೊಟ್ಟವರು ಮಾತ್ರ ಅದನ್ನು ನೋಡಬಹುದು.",
    en: "The link or QR carries your progress inside the link itself; nothing is uploaded. Only people you give the link to can see it.",
  },
  privacyOnlineTitle: { kn: "ಗೆಳೆಯರ ಜೊತೆ ಆನ್‌ಲೈನ್ ಆಟ", en: "Online games with friends" },
  privacyOnlineBody: {
    kn: "ಕೊಂಡಿ ಕಳುಹಿಸಿ ಗೆಳೆಯರ ಜೊತೆ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಆಡಿದಾಗ ಮಾತ್ರ, ಆಟದ ನಡೆಗಳು, ಪ್ರತಿ ಆಟಗಾರರ ಜಾಗಕ್ಕೆ ಒಂದು ಯಾದೃಚ್ಛಿಕ ಸಂಖ್ಯೆ ಮತ್ತು ಅವರು ಕೊನೆಯದಾಗಿ ಸಂಪರ್ಕದಲ್ಲಿದ್ದ ಸಮಯ Cloudflareನಲ್ಲಿರುವ ನಮ್ಮ ಆಟದ ಸರ್ವರ್‌ಗೆ (play.sirigannada.in) ಹೋಗುತ್ತವೆ. ಹೆಸರು ಕೇಳುವುದಿಲ್ಲ, ಮಾತುಕತೆಯ ಸೌಲಭ್ಯ ಇಲ್ಲ. ಒಂದು ದಿನ ಯಾರೂ ಆಡದಿದ್ದರೆ ಎಲ್ಲವೂ ಅಳಿಯುತ್ತವೆ. ಕೊಂಡಿ ಇರುವ ಯಾರಾದರೂ ಆ ಆಟಕ್ಕೆ ಸೇರಬಹುದು ಅಥವಾ ಅದನ್ನು ನೋಡಬಹುದು. ಒಂದೇ ಕಡೆಯಿಂದ ಲೆಕ್ಕವಿಲ್ಲದಷ್ಟು ಆಟಗಳು ತೆರೆಯದಂತೆ ತಡೆಯಲು ನೆಟ್‌ವರ್ಕ್ ವಿಳಾಸವನ್ನು ಸ್ವಲ್ಪ ಹೊತ್ತು ಎಣಿಕೆಗೆ ಬಳಸುತ್ತೇವೆ; ಆಟದ ಜೊತೆ ಅದನ್ನು ಉಳಿಸುವುದಿಲ್ಲ.",
    en: "Only when you play online with friends through a link, the moves of the game, a random number for each player's seat, and the time each player was last connected go to our game server (play.sirigannada.in), which runs on Cloudflare. We ask for no names and there is no chat. Everything is deleted after a day without play. Anyone who has the link can join or watch that game. To stop one place from opening endless games, your network address is used briefly for counting; it is not saved with the game.",
  },
  privacyWebTitle: { kn: "ಭೇಟಿಗಳ ಅಂಕಿಅಂಶ", en: "Visitor statistics" },
  privacyWebBody: {
    kn: "ಸಿರಿಗನ್ನಡವನ್ನು ಎಷ್ಟು ಜನ, ಎಲ್ಲಿಂದ ಬಳಸುತ್ತಾರೆ ಎಂದು ತಿಳಿಯಲು ಈ ತಾಣ Google Analytics ಬಳಸುತ್ತದೆ. ಅದು ನೀವು ತೆರೆದ ಪುಟಗಳು (ಪುಟದ ವಿಳಾಸ ಮಾತ್ರ; ನೀವು ಹುಡುಕಿದ್ದು ಅಥವಾ ಬರೆದದ್ದು ಎಂದಿಗೂ ಅಲ್ಲ), ನಿಮ್ಮ ನೆಟ್‌ವರ್ಕ್ ವಿಳಾಸದಿಂದ ಊಹಿಸಿದ ಅಂದಾಜು ಸ್ಥಳ (ದೇಶ, ನಗರ), ಮತ್ತು ಸಾಧನ, ಬ್ರೌಸರ್, ಪರದೆಯ ಗಾತ್ರವನ್ನು ದಾಖಲಿಸುತ್ತದೆ. ಹೊಸಬರನ್ನೂ ಮತ್ತೆ ಬಂದವರನ್ನೂ ಬೇರೆಯಾಗಿ ಎಣಿಸಲು Google ಕುಕೀಗಳನ್ನು (_ga) ಇಡುತ್ತದೆ. Google ನಿಮ್ಮ ನೆಟ್‌ವರ್ಕ್ ವಿಳಾಸವನ್ನು ಉಳಿಸಿಕೊಳ್ಳುವುದಿಲ್ಲ. Google Signals ಮತ್ತು ಜಾಹೀರಾತು ವೈಯಕ್ತೀಕರಣ ಆಫ್ ಆಗಿವೆ; ನೀವು ಉಳಿಸಿದ, ಹುಡುಕಿದ, ಬರೆದ ಅಥವಾ ಆಡಿದ ಯಾವುದನ್ನೂ Googleಗೆ ಕಳುಹಿಸುವುದಿಲ್ಲ. ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ Do Not Track ಆನ್ ಆಗಿದ್ದರೆ ಇದು ನಡೆಯುವುದೇ ಇಲ್ಲ. ಬೇಡವೆಂದರೆ ಈ ತಾಣದ ಕುಕೀಗಳನ್ನು ತಡೆಯಿರಿ ಅಥವಾ Googleನ opt-out ಸೇರ್ಪಡೆ (tools.google.com/dlpage/gaoptout) ಬಳಸಿ; ತಾಣ ಹಾಗೆಯೇ ಕೆಲಸ ಮಾಡುತ್ತದೆ. ತಾಣವನ್ನು Cloudflare ಒದಗಿಸುತ್ತದೆ; ಯಾವುದೇ ಜಾಲ ಸರ್ವರ್‌ನಂತೆ, ಪುಟ ಕಳುಹಿಸಲು ಅದಕ್ಕೆ ನಿಮ್ಮ ನೆಟ್‌ವರ್ಕ್ ವಿಳಾಸ ಕಾಣುತ್ತದೆ.",
    en: "To know how many people use Sirigannada and from where, this site uses Google Analytics. It records the pages you open (the page address only, never what you search or type), an approximate location (country and city) worked out from your network address, and your device, browser, and screen size. Google sets cookies (_ga) to tell new visitors from returning ones. Google does not keep your network address. Google Signals and ad personalisation are turned off, and nothing you save, search, type, or play is sent to Google. It does not run at all if your browser sends Do Not Track. To opt out otherwise, block cookies for this site or use Google's opt-out add-on (tools.google.com/dlpage/gaoptout); the site works the same either way. The site is hosted on Cloudflare, which, like any web server, sees your network address in order to send the page.",
  },
  privacyAppTitle: { kn: "Android ಆ್ಯಪ್", en: "Android app" },
  privacyAppBody: {
    kn: "Google Playನ ಸಿರಿಗನ್ನಡ ಆ್ಯಪ್ ಇದೇ ತಾಣವನ್ನು Chromeನಲ್ಲಿ ತೆರೆಯುತ್ತದೆ, ಹಾಗಾಗಿ ಮೇಲಿನದೆಲ್ಲ (Google Analytics ಸೇರಿ) ಅದಕ್ಕೂ ಅನ್ವಯಿಸುತ್ತದೆ. ಆ್ಯಪ್ ಯಾವ ಅನುಮತಿಯನ್ನೂ ಕೇಳುವುದಿಲ್ಲ, ತಾಣ ಸಂಗ್ರಹಿಸುವುದನ್ನು ಬಿಟ್ಟು ತನ್ನದೇ ಆಗಿ ಏನನ್ನೂ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.",
    en: "The Sirigannada app on Google Play opens this same site in Chrome, so everything above, Google Analytics included, applies to it too. The app asks for no permissions and collects nothing beyond what the site does.",
  },
  privacyFormsTitle: { kn: "ಸಂಪರ್ಕ ಮತ್ತು ಹೊರಗಿನ ಕೊಂಡಿಗಳು", en: "Contact and outside links" },
  privacyFormsBody: {
    kn: "ಸಂಪರ್ಕ ಫಾರ್ಮ್ ಮೂಲಕ ಕಳುಹಿಸಿದ ಸಂದೇಶ Google Formsಗೆ, GitHub ಬರಹಗಳು GitHubಗೆ ಹೋಗುತ್ತವೆ; ಅವುಗಳಿಗೆ ಅವುಗಳದೇ ಗೌಪ್ಯತಾ ನೀತಿ ಇದೆ. ಉತ್ತರ ಬೇಕಿದ್ದರೆ ಮಾತ್ರ ಇಮೇಲ್ ಕೊಡಿ. Instagram, X, ವಿಕಿಸೋರ್ಸ್‌ನಂತಹ ಹೊರಗಿನ ತಾಣಗಳ ಕೊಂಡಿಗಳು ಅವುಗಳ ನಿಯಮಗಳಿಗೆ ಒಳಪಡುತ್ತವೆ.",
    en: "Messages sent through the contact form go to Google Forms, and posts on GitHub go to GitHub, under their own privacy policies. Give an email only if you want a reply. Links to outside sites such as Instagram, X, and Wikisource follow those sites' rules.",
  },
  privacyChildrenTitle: { kn: "ಮಕ್ಕಳು", en: "Children" },
  privacyChildrenBody: {
    kn: "ಮಕ್ಕಳು ಖಾತೆ ಇಲ್ಲದೆ ತಾಣದ ಎಲ್ಲ ಭಾಗಗಳನ್ನು ಬಳಸಬಹುದು. ನಾವು ಹೆಸರು, ವಯಸ್ಸು ಅಥವಾ ಸಂಪರ್ಕ ವಿವರ ಕೇಳುವುದಿಲ್ಲ; ಮಗು ಉಳಿಸಿದ್ದು ಸಾಧನದಿಂದ ಹೊರಹೋಗುವುದಿಲ್ಲ. ಆನ್‌ಲೈನ್ ಆಟದಲ್ಲಿ ಆಟದ ನಡೆಗಳು ಮಾತ್ರ ಹೋಗುತ್ತವೆ, ಅಪರಿಚಿತರ ಜೊತೆ ಜೋಡಿಸುವುದಿಲ್ಲ. ಮೇಲೆ ಹೇಳಿದ ಭೇಟಿಗಳ ಅಂಕಿಅಂಶ ಎಲ್ಲರಿಗೂ ಒಂದೇ; ಅದು ಯಾರು ಎಂದು ಗುರುತಿಸುವುದಿಲ್ಲ.",
    en: "Children can use every part of the site without an account. We never ask for a name, age, or contact details, and nothing a child saves leaves the device. An online game sends only what is described above, and never matches players with strangers. The visitor statistics above work the same for everyone and never identify who someone is.",
  },
  privacyFamilyTitle: { kn: "ಸಿರಿಗನ್ನಡದ ಇತರ ಆ್ಯಪ್‌ಗಳು", en: "Other Sirigannada apps" },
  privacyFamilyBody: {
    kn: "ಸಿರಿಗನ್ನಡ ಹೆಸರಿನ ಇತರ ಆ್ಯಪ್‌ಗಳು (ಉದಾ. pu.sirigannada.in ನ KCET Prep) ಬೇರೆ ತಾಣಗಳಲ್ಲಿವೆ; ಅವುಗಳ ಸಂಗ್ರಹ ಪ್ರತ್ಯೇಕ, ಮತ್ತು ಪ್ರತಿಯೊಂದಕ್ಕೂ ಅದರದೇ ಗೌಪ್ಯತಾ ಪುಟ ಇದೆ. ಇಲ್ಲಿ ಉಳಿಸಿದ್ದು ಅಲ್ಲಿಗೆ ಹೋಗುವುದಿಲ್ಲ.",
    en: "Other apps under the Sirigannada name (for example KCET Prep at pu.sirigannada.in) are separate sites with separate storage, and each has its own privacy page. Nothing you save here is shared with them.",
  },
  privacyChangesTitle: { kn: "ಬದಲಾವಣೆಗಳು ಮತ್ತು ಪ್ರಶ್ನೆಗಳು", en: "Changes and questions" },
  privacyChangesBody: {
    kn: "ಈ ನೀತಿ ಬದಲಾದರೆ ಇದೇ ಪುಟ ಮತ್ತು ದಿನಾಂಕ ಬದಲಾಗುತ್ತದೆ; ಹಿಂದಿನ ಆವೃತ್ತಿಗಳು GitHubನಲ್ಲಿ ಇವೆ. ಪ್ರಶ್ನೆ ಇದ್ದರೆ ಸಂಪರ್ಕ ಪುಟ ಬಳಸಿ.",
    en: "If this policy changes, this page and its date change; earlier versions are on GitHub. For questions, use the Contact page.",
  },
} as const satisfies Record<string, Record<Locale, string>>;
