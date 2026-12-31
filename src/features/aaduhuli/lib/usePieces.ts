"use client";

import { useEffect, useMemo, useState } from "react";
import { legalMoves, type GameState, type Move } from "./game";

/** Turns taps on points into moves: a goat is placed with one tap, a piece on the board is picked up first. */
export function usePieces(game: GameState | null, onMove: (move: Move) => void) {
  const [selected, setSelected] = useState<number | null>(null);
  useEffect(() => setSelected(null), [game]);
  const targets = useMemo(
    () => new Set(game && selected !== null ? legalMoves(game).filter((m) => m.from === selected).map((m) => m.to) : []),
    [game, selected],
  );
  const placing = game !== null && game.turn === "goats" && game.toPlace > 0;
  const movable = useMemo(() => new Set(game && !placing && !game.outcome ? legalMoves(game).map((m) => m.from!) : []), [game, placing]);
  const onPoint = (point: number) => {
    if (!game) return;
    const own = game.cells[point] === (game.turn === "tigers" ? "t" : "g");
    if (own && !placing) return setSelected(point === selected ? null : point);
    const move = legalMoves(game).find((m) => m.to === point && m.from === (placing ? null : selected));
    setSelected(null);
    if (move) onMove(move);
  };
  return { selected, targets, movable, onPoint };
}
