"use client";

import type { Seat } from "../lib/board";
import { PawnMark } from "./PawnMark";

/** The line above the board: the mark of the player in turn, whose turn it is, and what is happening. */
export function TurnBar({ seat, headline, detail, strong }: { seat: Seat; headline: string; detail: string; strong: boolean }) {
  return (
    <div aria-live="polite" className={`mb-2 flex min-h-15 items-center gap-3 rounded-md border-2 px-3 py-1 ${strong ? "border-accent-strong bg-accent-soft" : "border-line bg-elevated"}`}>
      <PawnMark seat={seat} className="size-9 shrink-0" />
      <div className="min-w-0">
        <p className="text-lg font-semibold leading-snug text-ink">{headline}</p>
        <p className="text-base leading-snug text-ink">{detail}</p>
      </div>
    </div>
  );
}
