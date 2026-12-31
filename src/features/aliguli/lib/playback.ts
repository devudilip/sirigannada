import type { Frame } from "./game";

/** A whole turn is shown in about this long, however far it runs. */
const TURN_MS = 9000;
const MIN_STEP_MS = 60;
const MAX_STEP_MS = 280;
/** The empty pit and the capture stay up long enough to be read. */
const HOLD_MS = 900;

/** How long one frame stays up in a turn of `count` frames. */
export function frameMs(frame: Frame, count: number): number {
  if (frame.kind === "empty" || frame.kind === "capture") return HOLD_MS;
  return Math.min(MAX_STEP_MS, Math.max(MIN_STEP_MS, TURN_MS / count));
}

export const playbackMs = (frames: readonly Frame[]) => frames.reduce((sum, frame) => sum + frameMs(frame, frames.length), 0);
