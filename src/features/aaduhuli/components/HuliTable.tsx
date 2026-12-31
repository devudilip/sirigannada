"use client";

import type { ReactNode } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { GameRules } from "@/features/games/components/GameRules";
import { PlayHeader } from "@/features/games/components/PlayHeader";
import { SoundToggle } from "@/features/games/components/SoundToggle";
import { TurnBar } from "@/features/games/components/TurnBar";
import { wakeSound } from "@/features/games/lib/sound";
import { caption, type Cast } from "../lib/captions";
import type { GameState, Move } from "../lib/game";
import { RULES } from "../lib/rules";
import type { Scene } from "../lib/scenes";
import { usePieces } from "../lib/usePieces";
import { GoatCount } from "./GoatCount";
import { HuliBoard } from "./HuliBoard";
import { PieceIcon } from "./PieceIcon";

interface Props {
  game: GameState;
  scene: Scene | null;
  cast: Cast;
  /** The person holding this phone may move now. */
  ready: boolean;
  soundOn: boolean;
  onSound: (on: boolean) => void;
  onMove: (move: Move) => void;
  /** Shown between the title and the turn bar. */
  who?: ReactNode;
  /** Shown between the turn bar and the board. */
  notice?: ReactNode;
  children?: ReactNode;
}

const NONE: ReadonlySet<number> = new Set();

/** The running game, the same on one phone or two: turn bar, board, count and rules. */
export function HuliTable({ game, scene, cast, ready, soundOn, onSound, onMove, who, notice, children }: Props) {
  const { locale } = useApp();
  const { selected, targets, movable, onPoint } = usePieces(game, onMove);
  // Once the game is over the bar shows the side that won.
  const side = scene?.by ?? (game.outcome && game.outcome !== "draw" ? game.outcome : game.turn);
  return (
    <>
      <PlayHeader k="huliTitle"><SoundToggle on={soundOn} onChange={onSound} /></PlayHeader>
      {who}
      <TurnBar icon={<PieceIcon kind={side === "tigers" ? "t" : "g"} className="size-9 shrink-0" />} strong={ready} {...caption(locale, cast, game, scene, ready)} />
      {notice}
      <HuliBoard
        state={game}
        scene={scene}
        movable={ready && selected === null ? movable : NONE}
        selected={selected}
        targets={targets}
        disabled={!ready}
        onPoint={(point) => { wakeSound(); onPoint(point); }}
      />
      <GoatCount game={scene ?? game} flash={scene?.kind === "caught"} />
      {children}
      <GameRules rules={RULES} />
    </>
  );
}
