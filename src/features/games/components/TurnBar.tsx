import type { ReactNode } from "react";

/** The box above a board: the mark of the player in turn, whose turn it is, and what is happening. `strong` means: you, now. */
export function TurnBar({ icon, headline, detail, strong }: { icon?: ReactNode; headline: string; detail: string; strong: boolean }) {
  return (
    <div aria-live="polite" className={`mb-2 flex min-h-15 items-center gap-3 rounded-md border-2 px-3 py-1 ${strong ? "border-accent-strong bg-accent-soft" : "border-line bg-elevated"}`}>
      {icon}
      <div className="min-w-0">
        <p className="text-lg font-semibold leading-snug text-ink">{headline}</p>
        <p className="text-base leading-snug text-ink">{detail}</p>
      </div>
    </div>
  );
}
