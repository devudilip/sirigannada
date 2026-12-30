import { LINES, POSITIONS } from "../lib/board";

/** The board's lines, stretched over a square box; shared by the game and its picture on the hub. */
export function BoardLines({ strokeWidth = 0.7, className = "" }: { strokeWidth?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      {LINES.map((line) => (
        <polyline
          key={line.join("-")}
          points={line.map((i) => `${POSITIONS[i]!.x},${POSITIONS[i]!.y}`).join(" ")}
          className="fill-none stroke-secondary"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
