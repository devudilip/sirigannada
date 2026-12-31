"use client";

import { useEffect, useState } from "react";

/** Plays scenes one after another, calling `play` as each begins; `scene` is null when nothing is playing. */
export function useScenes<S extends { ms: number }>(play: (scene: S) => void) {
  const [scenes, setScenes] = useState<readonly S[]>([]);
  const [index, setIndex] = useState(0);
  const scene = scenes[index] ?? null;

  useEffect(() => {
    if (!scene) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), scene.ms);
    return () => clearTimeout(timer);
  }, [scene]);

  useEffect(() => {
    if (scene) play(scene);
    // Turning the sound on part-way through a scene should not replay it.
  }, [scene]);

  return {
    scene,
    start: (next: readonly S[]) => {
      setScenes(next);
      setIndex(0);
    },
    stop: () => setScenes([]),
  };
}
