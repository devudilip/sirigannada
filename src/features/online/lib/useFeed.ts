"use client";

import { useEffect } from "react";
import type { TableProps } from "./ui";

/** Shows the waiting actions one at a time: `show` is called with the next whenever nothing is `busy`. */
export function useFeed<G, A>({ waiting, next }: TableProps<G, A>, busy: boolean, show: (before: G, action: A, after: G) => void): void {
  useEffect(() => {
    if (busy || waiting === 0) return;
    const step = next();
    if (step) show(step.before, step.action, step.after);
    // `next` and `show` only read refs and call state setters.
  }, [busy, waiting]);
}
