"use client";

import { useEffect, useState } from "react";
import type { Scene } from "./scenes";
import { playScene } from "./sound";

/** Plays scenes one after another, with their sounds; `scene` is null when nothing is playing. */
export function useScenes(soundOn: boolean) {
  const [scenes, setScenes] = useState<readonly Scene[]>([]);
  const [index, setIndex] = useState(0);
  const scene = scenes[index] ?? null;

  useEffect(() => {
    if (!scene) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), scene.ms);
    return () => clearTimeout(timer);
  }, [scene]);

  useEffect(() => {
    if (scene && soundOn) playScene(scene);
    // Turning the sound on part-way through a scene should not replay it.
  }, [scene]);

  return {
    scene,
    start: (next: readonly Scene[]) => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setScenes(reduced ? next.filter((s) => s.kind !== "step") : next);
      setIndex(0);
    },
    stop: () => setScenes([]),
  };
}
