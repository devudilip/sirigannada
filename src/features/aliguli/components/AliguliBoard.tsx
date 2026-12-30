"use client";

import { useApp } from "@/components/providers/AppProviders";
import { PITS, ROW, ownerOf, type Frame } from "../lib/game";
import { text } from "../lib/text";
import { Seeds } from "./Seeds";

interface Props {
  pits: readonly number[];
  /** The moment being played back, if any. */
  frame: Frame | null;
  /** Pits the person may lift now. */
  playable: readonly number[];
  names: readonly [string, string];
  onPit: (pit: number) => void;
}

const FAR_ROW = Array.from({ length: ROW }, (_, i) => PITS - 1 - i);
const NEAR_ROW = Array.from({ length: ROW }, (_, i) => i);

/** The board: the far row above, the near row below. Seeds travel anticlockwise. */
export function AliguliBoard({ pits, frame, playable, names, onPit }: Props) {
  const { locale } = useApp();
  const cell = (pit: number) => {
    const seeds = pits[pit]!;
    const far = ownerOf(pit) === 1;
    const label = text(locale, "pit", { name: names[ownerOf(pit)], n: (pit % ROW) + 1, seeds });
    const lit = frame?.at === pit;
    const tone = lit ? (frame.kind === "capture" ? "border-accent-strong bg-accent-soft" : "border-ink bg-gold-soft") : "border-line-strong bg-surface";
    const content = (
      <>
        <span className={`flex aspect-square w-full items-center justify-center rounded-full border-2 ${playable.includes(pit) ? "border-accent-strong bg-surface" : tone}`}>
          <Seeds count={seeds} className="size-full" />
        </span>
        <span className="text-base font-semibold leading-6 text-ink">{seeds}</span>
      </>
    );
    const shape = `flex min-h-18 min-w-0 items-center justify-center ${far ? "flex-col-reverse" : "flex-col"}`;
    return playable.includes(pit) ? (
      <button key={pit} type="button" aria-label={label} onClick={() => onPit(pit)} className={shape}>
        {content}
      </button>
    ) : (
      <div key={pit} role="img" aria-label={label} className={shape}>
        {content}
      </div>
    );
  };
  return (
    <div role="group" aria-label={text(locale, "board")} className="mx-auto grid w-full max-w-2xl grid-cols-7 gap-x-1 gap-y-3 rounded-lg border-2 border-secondary bg-elevated p-1.5 sm:gap-x-3 sm:p-4">
      {FAR_ROW.map(cell)}
      {NEAR_ROW.map(cell)}
    </div>
  );
}
