"use client";

import { useEffect } from "react";
import { PICTUREBOOK_ASSET_BASE } from "@/lib/assetBase";

/** The worker is a plain script, so the asset base it must cache is passed in its URL. */
export const SERVICE_WORKER_URL = `/sw.js?assets=${encodeURIComponent(PICTUREBOOK_ASSET_BASE)}`;

const REGISTER_DELAY_MS = 3000;

/** Registers public/sw.js once in production. Renders nothing. */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    // The first install downloads about 1 MB for offline use; let the page finish loading first.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const register = () => {
      timer = setTimeout(() => {
        navigator.serviceWorker.register(SERVICE_WORKER_URL, { scope: "/" }).catch(() => {
          /* offline support is progressive; failing silently is fine */
        });
      }, REGISTER_DELAY_MS);
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
    return () => { clearTimeout(timer); window.removeEventListener("load", register); };
  }, []);
  return null;
}
