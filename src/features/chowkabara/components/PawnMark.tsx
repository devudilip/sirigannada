import type { Seat } from "../lib/board";

const SHAPES = {
  0: <circle cx="12" cy="12" r="9" className="fill-accent" />,
  1: <rect x="4" y="4" width="16" height="16" rx="2" className="fill-sky" />,
  2: <path d="M12 2 22 12 12 22 2 12z" className="fill-gold" />,
  3: <path d="M12 3 22 20H2z" className="fill-elevated" />,
} as const;

/** A player's pawn. Each seat has its own shape as well as its own colour. */
export function PawnMark({ seat, className = "" }: { seat: Seat; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`stroke-ink ${className}`} strokeWidth={1.6} strokeLinejoin="round">
      {SHAPES[seat]}
    </svg>
  );
}
