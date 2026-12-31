"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { AWAY_MS, IDLE_MS } from "../lib/protocol";
import { text } from "../lib/text";

/** A little over the server's own limits, so that the button works the first time it is pressed. */
const AWAY_MARGIN_MS = 2_000;
/** The server starts counting once the last action has been shown, which can take this long. */
const IDLE_MARGIN_MS = 12_000;

/**
 * Offers to let the server play for someone who has dropped off or stopped playing. Give it a `key`
 * that changes with every turn and connection, so that the wait starts afresh.
 */
export function QuietPlayer({ name, here, onCover }: { name: string; here: boolean; onCover: () => void }) {
  const { locale } = useApp();
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), here ? IDLE_MS + IDLE_MARGIN_MS : AWAY_MS + AWAY_MARGIN_MS);
    return () => clearTimeout(timer);
  }, [here]);
  if (here && !waited) return null;
  return (
    <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-ink">
      <p>{text(locale, here ? "slow" : "away", { name })}</p>
      {waited && <Button variant="secondary" onClick={onCover}>{text(locale, "cover")}</Button>}
    </div>
  );
}
