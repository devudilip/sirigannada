/** GA4 web stream "sirigannada" (stream ID 15731170305). Public; baked into the static export. */
export const MEASUREMENT_ID = "G-PPV05Q4NXS";

/** Only the live site counts: preview deploys, localhost and the apex redirect stay out. */
const LIVE_HOST = "www.sirigannada.in";

/** True when the GA tag may run: live host and the visitor has not turned on Do Not Track. */
export function analyticsEnabled(hostname: string, doNotTrack: string | null | undefined): boolean {
  return hostname === LIVE_HOST && doNotTrack !== "1";
}
