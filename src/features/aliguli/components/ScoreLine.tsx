"use client";

import { useApp } from "@/components/providers/AppProviders";
import { text } from "../lib/text";

/** A player's name and seeds won, beside their row. */
export function ScoreLine({ name, seeds }: { name: string; seeds: number }) {
  const { locale } = useApp();
  return (
    <p className="my-2 flex justify-between text-base text-ink">
      <span className="font-semibold">{name}</span>
      <span>{text(locale, "seeds", { n: seeds })}</span>
    </p>
  );
}
