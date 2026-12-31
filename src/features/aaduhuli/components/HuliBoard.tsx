"use client";

import { useT } from "@/components/providers/AppProviders";
import type { StringKey } from "@/lib/i18n";
import { POSITIONS } from "../lib/board";
import type { Cell, GameState } from "../lib/game";
import type { Scene } from "../lib/scenes";
import { BoardLines } from "./BoardLines";
import { LastMove } from "./LastMove";
import { MovingPiece } from "./MovingPiece";
import { PieceIcon } from "./PieceIcon";

const pointLabel = (cell: Cell): StringKey => (cell === "t" ? "huliPointTiger" : cell === "g" ? "huliPointGoat" : "huliPointEmpty");

interface Props {
  state: GameState;
  /** The move being played back, if any. */
  scene: Scene | null;
  /** Pieces that can be picked up now. */
  movable: ReadonlySet<number>;
  selected: number | null;
  /** Points the selected piece can go to. */
  targets: ReadonlySet<number>;
  disabled: boolean;
  onPoint: (point: number) => void;
}

/** The 23-point board: every point is a button, so it also works with a keyboard and a screen reader. */
export function HuliBoard({ state, scene, movable, selected, targets, disabled, onPoint }: Props) {
  const t = useT();
  const cells = scene?.cells ?? state.cells;
  const lastMove = scene ? null : state.lastMove;
  return (
    <div role="group" aria-label={t("huliBoardLabel")} className="relative mx-auto aspect-square w-full max-w-lg">
      <BoardLines className="absolute inset-0 size-full" />
      {lastMove && <LastMove key={`${lastMove.from}-${lastMove.to}`} move={lastMove} />}
      {cells.map((cell, i) => {
        const { x, y } = POSITIONS[i]!;
        const isTarget = targets.has(i);
        const ring = selected === i ? "bg-accent-soft outline-2 outline-accent-strong" : movable.has(i) ? "bg-elevated outline-2 outline-accent" : lastMove?.to === i ? "bg-gold-soft" : "";
        return (
          <button
            key={i}
            type="button"
            // Not `disabled`: that would drop keyboard focus on every phone turn.
            aria-disabled={disabled}
            aria-pressed={selected === i}
            aria-label={t(pointLabel(cell), { n: i + 1 })}
            onClick={() => !disabled && onPoint(i)}
            style={{ left: `${x}%`, top: `${y}%` }}
            className={`absolute flex aspect-square w-[11.2%] -translate-1/2 items-center justify-center rounded-full ${ring}`}
          >
            {cell ? (
              <PieceIcon kind={cell} className="size-[88%]" />
            ) : isTarget ? (
              <span className="size-1/2 rounded-full border-2 border-elevated bg-accent-strong" />
            ) : (
              <span className="size-1/4 rounded-full bg-secondary" />
            )}
          </button>
        );
      })}
      {scene && <MovingPiece key={scene.kind} scene={scene} />}
    </div>
  );
}
