"use client";

import { useEffect, useState } from "react";
import { loadSoundOn, saveSoundOn } from "./sound";

/** The mute choice, kept on the device. */
export function useSoundOn(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(true);
  useEffect(() => setOn(loadSoundOn()), []);
  return [on, (next) => { setOn(next); saveSoundOn(next); }];
}
