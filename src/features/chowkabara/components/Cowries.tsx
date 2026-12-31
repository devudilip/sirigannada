"use client";

import { useEffect, useState } from "react";

const FLIP_MS = 90;
const REST = [false, false, false, false] as const;

/** The four shells: a toothed slit when the mouth is up, a plain back when it is down. They tumble while in the air. */
export function Cowries({ shells, tossing }: { shells: readonly boolean[] | null; tossing: boolean }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!tossing) return;
    const timer = setInterval(() => setTick((n) => n + 1), FLIP_MS);
    return () => clearInterval(timer);
  }, [tossing]);
  return (
    <div aria-hidden="true" className="flex gap-1.5">
      {(shells ?? REST).map((landed, i) => {
        const up = tossing ? (tick + i) % 2 === 0 : landed;
        return (
          <svg key={i} viewBox="0 0 24 32" className={`h-10 w-7.5 stroke-ink ${shells ? "" : "opacity-40"} ${tossing ? "cowrie-toss" : ""}`} style={{ animationDelay: `${i * 70}ms` }} strokeWidth={1.6} strokeLinecap="round">
            <ellipse cx="12" cy="16" rx="10" ry="14" className={up ? "fill-elevated" : "fill-gold-soft"} />
            {up ? <path d="M12 6v20M9 10h6M9 14h6M9 18h6M9 22h6" fill="none" /> : <path d="M8 9q4-3 8 0" fill="none" />}
          </svg>
        );
      })}
    </div>
  );
}
