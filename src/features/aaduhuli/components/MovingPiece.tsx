import type { CSSProperties } from "react";
import { POSITIONS } from "../lib/board";
import type { Scene } from "../lib/scenes";
import { PieceIcon } from "./PieceIcon";

const at = (point: number): CSSProperties => ({ left: `${POSITIONS[point]!.x}%`, top: `${POSITIONS[point]!.y}%` });
const BOX = "pointer-events-none absolute z-10 flex aspect-square w-[11.2%] -translate-1/2 items-center justify-center";

/** The piece on its way during a scene, or the goat being taken. */
export function MovingPiece({ scene: { kind, by, move } }: { scene: Scene }) {
  if (kind === "caught") {
    return (
      <span aria-hidden="true" style={at(move.over!)} className={BOX}>
        <span className="goat-ring absolute inset-0 rounded-full border-4 border-accent-strong" />
        <PieceIcon kind="g" className="goat-taken size-[88%]" />
      </span>
    );
  }
  const from = move.from === null ? undefined : POSITIONS[move.from]!;
  const start = from ? ({ "--from-x": `${from.x}%`, "--from-y": `${from.y}%` } as CSSProperties) : {};
  return (
    <span aria-hidden="true" style={{ ...at(move.to), ...start }} className={`${BOX} ${kind === "place" ? "piece-place" : kind === "leap" ? "piece-leap" : "piece-walk"}`}>
      <PieceIcon kind={by === "tigers" ? "t" : "g"} className="size-[88%]" />
    </span>
  );
}
