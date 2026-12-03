"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { analyticsEnabled, MEASUREMENT_ID } from "@/lib/analytics";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

/** First call: defines the gtag queue, configures the stream, and loads gtag.js once the page is idle. */
function gtag(...args: unknown[]) {
  if (!window.gtag) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      // gtag.js expects the Arguments object, not an array.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", MEASUREMENT_ID, {
      send_page_view: false,
      page_location: window.location.origin + window.location.pathname,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const load = () => {
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
      document.head.appendChild(s);
    };
    const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(load) : setTimeout(load, 1));
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
  }
  window.gtag(...args);
}

/**
 * GA4 for visitor counts and countries only (privacy page: "Visitor statistics"). Runs only on the
 * live host, in production builds, and not when Do Not Track is on. Page views are sent by hand
 * with the path alone, never the query string, so searches (?q=) and shared-progress links never
 * reach Google. No custom events: nothing typed, saved, or played is sent. In the GA web stream
 * keep Enhanced measurement's "site search" OFF: it reads ?q= itself and sends the search term.
 */
export function GoogleAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!analyticsEnabled(window.location.hostname, navigator.doNotTrack)) return;
    // `set` first: Enhanced measurement's own events (scroll, outbound clicks…) read it too.
    const page_location = window.location.origin + pathname;
    gtag("set", { page_location });
    gtag("event", "page_view", { page_location });
  }, [pathname]);

  return null;
}
