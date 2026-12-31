"use client";

import { useT } from "@/components/providers/AppProviders";
import { SAFE_SQUARES, SIZE, squareAt, type Seat } from "../lib/board";
import type { GameState } from "../lib/game";
import type { Scene } from "../lib/scenes";
import { PawnMark } from "./PawnMark";

interface Props {
  state: GameState;
  /** Pawns the person may move now; empty while the phone plays. */
  movable: readonly number[];
  names: readonly string[];
  /** What is being played back; its square is marked. */
  scene: Scene | null;
  onPawn: (pawn: number) => void;
}

/** The 5×5 board. Pawns of one player on one square are drawn once, with a count. */
export function ChowkaBoard({ state, movable, names, scene, onPawn }: Props) {
  const t = useT();
  const { seats, pawns, turn } = state;
  return (
    <div role="group" aria-label={t("chowkaBoardLabel")} className="mx-auto grid aspect-square w-full max-w-lg grid-cols-5 border-2 border-secondary">
      {Array.from({ length: SIZE * SIZE }, (_, square) => {
        const groups = seats.flatMap((seat, player) => {
          const count = pawns[player]!.filter((step) => squareAt(seat, step) === square).length;
          return count > 0 ? [{ seat, player, count }] : [];
        });
        const pawn = movable.find((i) => squareAt(seats[turn]!, pawns[turn]![i]!) === square);
        const label = [
          t("chowkaSquare", { row: Math.floor(square / SIZE) + 1, col: (square % SIZE) + 1 }),
          ...groups.map((g) => `${names[g.player]} ${g.count}`),
          ...(pawn === undefined ? [] : [t("chowkaMoveHere")]),
        ].join(", ");
        const content = <SquareContent safe={SAFE_SQUARES.has(square)} groups={groups} />;
        const marked = scene?.square === square;
        const tone = !marked ? "bg-elevated" : scene.kind === "step" ? "bg-gold-soft" : "square-flash z-10 bg-accent-soft outline-4 -outline-offset-2 outline-accent-strong";
        const base = "relative flex aspect-square items-center justify-center border border-line-strong";
        return pawn === undefined ? (
          <div key={square} role="img" aria-label={label} className={`${base} ${tone}`}>{content}</div>
        ) : (
          <button key={square} type="button" aria-label={label} onClick={() => onPawn(pawn)} className={`${base} z-10 bg-accent-soft outline-3 -outline-offset-2 outline-accent-strong`}>
            {content}
          </button>
        );
      })}
    </div>
  );
}

function SquareContent({ safe, groups }: { safe: boolean; groups: readonly { seat: Seat; count: number }[] }) {
  const size = groups.length > 1 ? "size-6" : "size-9";
  return (
    <>
      {safe && (
        <svg viewBox="0 0 10 10" aria-hidden="true" className="absolute inset-0 size-full stroke-line-strong" strokeWidth={0.25}>
          <path d="M0 0 10 10M10 0 0 10" />
        </svg>
      )}
      <span className="relative flex flex-wrap items-center justify-center gap-0.5">
        {groups.map(({ seat, count }) => (
          <span key={seat} className="flex items-center">
            <PawnMark seat={seat} className={size} />
            {count > 1 && <span className="text-sm font-bold leading-none text-ink">{count}</span>}
          </span>
        ))}
      </span>
    </>
  );
}
