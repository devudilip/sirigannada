import { POSITIONS } from "../lib/board";
import type { Move } from "../lib/game";

/** The way the last piece went, and a cross where a goat was taken. It stays until the next move. */
export function LastMove({ move: { from, to, over } }: { move: Move }) {
  const end = POSITIONS[to]!;
  const start = from === null ? null : POSITIONS[from]!;
  const taken = over === null ? null : POSITIONS[over]!;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full fill-none stroke-accent-strong" strokeLinecap="round">
      {start && <path d={`M${start.x} ${start.y}L${end.x} ${end.y}`} strokeWidth={1.6} strokeDasharray="0.1 3" />}
      {start && <circle cx={start.x} cy={start.y} r={3} strokeWidth={0.8} />}
      {taken && <path d={`M${taken.x - 2.6} ${taken.y - 2.6}l5.2 5.2m0-5.2l-5.2 5.2`} strokeWidth={1.8} />}
    </svg>
  );
}
