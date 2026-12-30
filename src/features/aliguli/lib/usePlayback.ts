"use client";

import { useEffect, useState } from "react";
import type { Frame } from "./game";

/** A whole turn is shown in about this long, however far it runs. */
const TURN_MS = 9000;
const MIN_STEP_MS = 60;
const MAX_STEP_MS = 280;
/** The empty pit and the capture stay up long enough to be read. */
const HOLD_MS = 900;

/** Plays a turn's frames one after another; `frame` is null when nothing is playing. */
export function usePlayback() {
  const [frames, setFrames] = useState<readonly Frame[]>([]);
  const [index, setIndex] = useState(0);
  const frame = frames[index] ?? null;

  useEffect(() => {
    if (!frame) return;
    const step = Math.min(MAX_STEP_MS, Math.max(MIN_STEP_MS, TURN_MS / frames.length));
    const hold = frame.kind === "empty" || frame.kind === "capture";
    const timer = setTimeout(() => setIndex((i) => i + 1), hold ? HOLD_MS : step);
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
