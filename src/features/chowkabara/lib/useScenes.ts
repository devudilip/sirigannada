"use client";

import { useScenes as usePlayback } from "@/features/games/lib/useScenes";
import type { Scene } from "./scenes";
import { playScene } from "./sound";

/** ಚೌಕಾಬಾರ playback with its sounds. People who prefer less motion are spared the square-by-square walk. */
export function useScenes(soundOn: boolean) {
  const { scene, start, stop } = usePlayback<Scene>((next) => { if (soundOn) playScene(next); });
  return {
    scene,
    start: (next: readonly Scene[]) => start(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? next.filter((s) => s.kind !== "step") : next),
    stop,
  };
}
