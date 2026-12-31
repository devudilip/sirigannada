"use client";

import { useEffect, useState } from "react";
import type { Frame } from "./game";
import { frameMs } from "./playback";

/** Plays a turn's frames one after another; `frame` is null when nothing is playing. */
export function usePlayback() {
  const [frames, setFrames] = useState<readonly Frame[]>([]);
  const [index, setIndex] = useState(0);
  const frame = frames[index] ?? null;

  useEffect(() => {
    if (!frame) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), frameMs(frame, frames.length));
    return () => clearTimeout(timer);
  }, [frame, frames]);

  return {
    frame,
    start: (next: readonly Frame[]) => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setFrames(reduced ? next.filter((f) => f.kind === "empty" || f.kind === "capture") : next);
      setIndex(0);
    },
    stop: () => setFrames([]),
  };
}
