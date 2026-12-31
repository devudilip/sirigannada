# Changelog

All notable changes to Sirigannada are recorded here. Dates are UTC.

## [Unreleased]

### Features
- ಚೌಕಾಬಾರ, ಆಡು ಹುಲಿ ಆಟ and ಅಳಿಗುಳಿ ಮಣೆ online (`/games/<game>/online`): make a link, send it to friends, and play from your own phones, with no account. A lost connection or a refresh returns you to your seat, and the phone can play for someone who has gone. When the free server plan runs out for the day, players are told why and when it opens again. Needs the room server in `apps/game-rooms`; `/privacy` updated to match
- ಚೌಕಾಬಾರ is easier to follow: a clear turn bar, the player's mark on the throw button, tumbling cowries, pawns that walk square by square, and a hit shown on the board before the pawn goes back. Cowrie and hit sounds, with a mute button
- ಆಡು ಹುಲಿ ಆಟ is easier to follow, above all online: a clear turn bar on both phones, pieces that slide, a tiger that leaps, the goat shown being taken, and a trail and a cross that stay until the next move. ಅಳಿಗುಳಿ ಮಣೆ has the same turn bar
- ಆಡು ಹುಲಿ ಆಟ has sounds too, on one phone and online: a tap for a goat, a heavier one for a tiger, a knock for a capture. One mute choice for both games
- ಚೌಕಾಬಾರ rule: until you hit a pawn, yours stop on the square just before their home instead of going round again. If every player's pawns end up waiting there, the game is a draw
- Playing online is now one of the answers to ಯಾರ ಜೊತೆ? in all three board games, and the link is made right there; the home page and `/games` say so
- Phone tab bar is now ಮನೆ · ಕಥೆ · ಆಟಗಳು · ಪುಸ್ತಕ · ಇನ್ನಷ್ಟು, and the header follows the same order; ನಿಘಂಟು is at the top of More
- ಅಳಿಗುಳಿ ಮಣೆ at `/games/aliguli-mane`, against the phone or a friend, with every seed shown as it is sown
- Android app (Trusted Web Activity) project in `apps/android/`, package `in.sirigannada.app` (#47)
- Android 1.0.1 (versionCode 4): long-press shortcuts for ಮಕ್ಕಳ ಕಥೆ and ಆಟಗಳು next to ನಿಘಂಟು and ಗ್ರಂಥಾಲಯ
- ಗೌಪ್ಯತೆ · Privacy page at `/privacy`, linked from the footer and More
- ಧನ್ಯವಾದಗಳು · Thank you section on `/about` for app testers, text reviewers and code contributors
- ಪರೀಕ್ಷೆ (FDA, SDA, PDO exam preparation, exam.sirigannada.in) listed on `/apps`
- ಪದಬಂಧ: 365 crosswords per language (was 120), 393 new everyday Kannada words with original clues, and a generator that rotates through the whole list, so a daily player stops meeting the same answers every few days

- Google Analytics 4 is back for visitor counts and countries: page path only (no query string), no custom events, Signals and ad personalisation off. `/privacy` updated to match

### Fixes
- Slow phones: a shelf (library, picture books) no longer jumps back to the top when you scroll before it has finished loading
- Slow phones: story and history shelves load small covers as they come into view, not every full-size picture at once, and story lists no longer carry the text of every story
- App and offline: on a weak signal a saved page opens after 3 seconds instead of waiting for the network; build files are no longer downloaded again on every open; the offline download starts after the page has loaded
- ಪದಬಂಧ clues: Kannada grammar slips (ತನಗಿಂತ, ನೇಯ್ದ), clues that gave away their own answer or another answer in the same grid, and English clues that used a rare dictionary sense (ಬಾಳೆ "sea fish", ಲೋಹ "red", ತತ್ವ "the letter ತ")

### Removed
- Google Analytics 4. Visitor counts come from Cloudflare's server-side analytics only

## [0.3.0] — 2026-09-16

### Features
- ಚಿತ್ರಪುಸ್ತಕಗಳು · Picture books: 40 Kannada picture books from StoryWeaver (Pratham Books, CC BY 4.0) in a phone-first reader with narration, tap-to-look-up, offline saving, and per-book credits pages (#86, #90)
- App-wide audio player with a mini-player, Media Session controls, per-story position memory, and byte-range serving from cached audio (#80)
- New UX and brand: five-tab shell, coral and turmeric palette, outlined ಸಿ mark, redesigned home, library, dictionary, proverbs (alphabetical index and letter rail), reader bars, games, alphabet and offline manager; ಇಂದಿನ ಗಾದೆ on the home page (#79)
- Site footer and ಸಂಪರ್ಕ · Contact page with a public feedback form and GitHub channels (#82)
- Google Analytics 4 tag, owner-approved (#78)

### Fixes
- Mini-player no longer hidden under the tab bar on iPhone (#88)
- Share cards: full word gloss, legible preview, flag-colour wordmark (#85)
- Visible page turn on single-page screens; Kannada ascenders no longer clipped in titles

### Corpus
12 public-domain books (unchanged), 2,194 proverbs, 40 CC BY 4.0 picture books.

## [0.2.0] — 2026-09-06

- On-device share image cards for a word, a ಗಾದೆ, the daily word, and a library verse (#20)
- /games hub with daily word and 120 generated Padabandha crosswords (#72, #73)
- Contributor process: accepted issues, DCO, code-owner review, preview branches (#22, #25)

## [0.1.0] — 2026-09-02

First public cut: a static, offline-capable Kannada dictionary and classics reader.

### Features
- Dictionary search (exact → prefix → phonetic), English reverse lookup, Latin transliteration, word of the day (Alar, ODbL)
- Measurement-based page-turn reader with spread mode, paper themes, chapters, bookmarks, progress, tap-to-lookup
- Installable PWA (hand-written service worker)
- `/credits` — author, death year, source, and licence for every book, plus Alar ODbL credit

### Corpus (12 books)
Basavanna, Akka Mahadevi, Allama Prabhu, Chennabasavanna; Sarvajna tripadis; Kumaravyasa Bharata Adiparva sandhis 1–5; Purandaradasa kirtanes; Kanakadasa Haribhaktisara; Lakshmisha Jaimini Bharata sandhis 1–4; Shishunala Sharif tatvapadas; Jagannatha Dasa Harikathamrutasara sandhis 1–4; Panje Mangesha Rao ಕೋಟಿ ಚೆನ್ನಯ.

Every book has a `provenance` block. Only public-domain texts (author died ≤ 1965).
