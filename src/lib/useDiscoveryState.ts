"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { scrollToRestore } from "./scrollMemory";

const SAVE_DELAY_MS = 200;

/** Preserve a shelf during this tab's browsing session, including its loaded batch and scroll. */
export function useDiscoveryState<T extends Record<string, string | number>>(initial: T, ready = true) {
  const pathname = usePathname();
  const key = `sg:discovery:${pathname}`;
  const [value, setValue] = useState(initial);
  const [loaded, setLoaded] = useState(false);
  const start = useRef(initial);
  const latest = useRef(initial);
  const scroll = useRef(0);
  const touched = useRef(false);
  const restored = useRef(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? "null");
      if (saved?.value && Object.keys(start.current).every((k) => typeof saved.value[k] === typeof start.current[k])) {
        setValue(saved.value);
        scroll.current = Number(saved.scroll) || 0;
      }
    } catch { /* Browsing still works when session storage is unavailable. */ }
    setLoaded(true);
  }, [key]);
  useEffect(() => {
    const touch = () => { touched.current = true; };
    const events = ["touchmove", "wheel", "keydown"] as const;
    events.forEach((name) => window.addEventListener(name, touch, { passive: true }));
    return () => events.forEach((name) => window.removeEventListener(name, touch));
  }, []);
  useEffect(() => { latest.current = value; }, [value]);
  // Once per visit: later filter changes must not move the page.
  useEffect(() => {
    if (!loaded || !ready || restored.current) return;
    const saved = scroll.current;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        restored.current = true;
        const top = scrollToRestore(saved, touched.current);
        if (top !== null) window.scrollTo(0, top);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [loaded, ready]);
  useEffect(() => {
    if (!loaded || !ready) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      timer = undefined;
      try { sessionStorage.setItem(key, JSON.stringify({ value: latest.current, scroll: scroll.current })); } catch { /* Optional persistence. */ }
    };
    // Storage writes are synchronous, so write once the scroll pauses and not on every scroll event.
    const remember = () => {
      scroll.current = window.scrollY;
      clearTimeout(timer);
      timer = setTimeout(save, SAVE_DELAY_MS);
    };
    const flush = () => { if (timer !== undefined) { clearTimeout(timer); save(); } };
    window.addEventListener("scroll", remember, { passive: true });
    window.addEventListener("pagehide", flush);
    return () => { window.removeEventListener("scroll", remember); window.removeEventListener("pagehide", flush); flush(); };
  }, [key, loaded, ready]);
  const update = useCallback((patch: Partial<T>) => {
    setValue((previous) => {
      const next = { ...previous, ...patch };
      try { sessionStorage.setItem(key, JSON.stringify({ value: next, scroll: window.scrollY })); } catch { /* Optional persistence. */ }
      return next;
    });
  }, [key]);
  return [value, update] as const;
}
