import localFont from "next/font/local";

/*
 * Self-hosted copies of the Google Fonts files (SIL OFL 1.1, licences in src/fonts), so a
 * build never depends on Google. `next/font/google` broke builds at random: Google sometimes
 * answers with `/l/font?kit=…&skey=…` URLs, which Next cannot parse.
 *
 * One face per script keeps the browser downloading only the scripts a page uses. next/font/local
 * has no per-file unicode-range, hence one call each; globals.css joins them into --font-anek,
 * --font-archivo and --font-noto-serif. next/font needs literal arguments, so no shared constants.
 */

const anekKannada = localFont({
  src: "../fonts/anek-kannada.kannada.woff2",
  variable: "--font-anek-kannada",
  weight: "400 700",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0951-0952, U+0964-0965, U+0B83, U+0C80-0CF3, U+1CD0, U+1CD2-1CD3, U+1CDA, U+1CF2, U+1CF4, U+200C-200D, U+20B9, U+25CC, U+A830-A835" }],
});

const anekLatinExt = localFont({
  src: "../fonts/anek-kannada.latin-ext.woff2",
  variable: "--font-anek-latin-ext",
  weight: "400 700",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

const anekLatin = localFont({
  src: "../fonts/anek-kannada.latin.woff2",
  variable: "--font-anek-latin",
  weight: "400 700",
  display: "swap",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

// Fixed weights, not a range: the design sets bold Latin (700) in Archivo 800.
const archivoLatinExt = localFont({
  src: [
    { path: "../fonts/archivo.latin-ext.woff2", weight: "400" },
    { path: "../fonts/archivo.latin-ext.woff2", weight: "600" },
    { path: "../fonts/archivo.latin-ext.woff2", weight: "800" },
  ],
  variable: "--font-archivo-latin-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

const archivoLatin = localFont({
  src: [
    { path: "../fonts/archivo.latin.woff2", weight: "400" },
    { path: "../fonts/archivo.latin.woff2", weight: "600" },
    { path: "../fonts/archivo.latin.woff2", weight: "800" },
  ],
  variable: "--font-archivo-latin",
  display: "swap",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

const notoSerifKannada = localFont({
  src: "../fonts/noto-serif-kannada.kannada.woff2",
  variable: "--font-noto-serif-kannada",
  weight: "400 700",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0951-0952, U+0964-0965, U+0B83, U+0C80-0CF3, U+1CD0, U+1CD2-1CD3, U+1CDA, U+1CF2, U+1CF4, U+200C-200D, U+20B9, U+25CC, U+A830-A835" }],
});

const notoSerifLatinExt = localFont({
  src: "../fonts/noto-serif-kannada.latin-ext.woff2",
  variable: "--font-noto-serif-latin-ext",
  weight: "400 700",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

const notoSerifLatin = localFont({
  src: "../fonts/noto-serif-kannada.latin.woff2",
  variable: "--font-noto-serif-latin",
  weight: "400 700",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

/** Class names that define every font variable; goes on <html>. */
export const fontVariables = [
  anekKannada,
  anekLatinExt,
  anekLatin,
  archivoLatinExt,
  archivoLatin,
  notoSerifKannada,
  notoSerifLatinExt,
  notoSerifLatin,
]
  .map((font) => font.variable)
  .join(" ");
