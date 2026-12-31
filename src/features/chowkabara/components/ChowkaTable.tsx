"use client";

import type { ReactNode } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { GameRules } from "@/features/games/components/GameRules";
import { PlayHeader } from "@/features/games/components/PlayHeader";
import { SoundToggle } from "@/features/games/components/SoundToggle";
import { TurnBar } from "@/features/games/components/TurnBar";
import { wakeSound } from "@/features/games/lib/sound";
import { caption, type Cast } from "../lib/captions";
import { movablePawns, throwValue, type GameState } from "../lib/game";
import { RULES } from "../lib/rules";
import type { Scene } from "../lib/scenes";
import { ChowkaBoard } from "./ChowkaBoard";
import { PawnMark } from "./PawnMark";
import { ScoreRow } from "./ScoreRow";
import { ThrowRow } from "./ThrowRow";

interface Props {
  game: GameState;
  scene: Scene | null;
  cast: Cast;
  /** The person holding this phone may throw or move now. */
  ready: boolean;
  /** What the throw button says while it cannot be pressed. */
  waitLabel: string;
  soundOn: boolean;
  onSound: (on: boolean) => void;
  onThrow: () => void;
  onPawn: (pawn: number) => void;
  /** Shown between the turn bar and the board. */
  notice?: ReactNode;
  /** Takes the place of the throw button once the game is over. */
  whenOver: ReactNode;
  children?: ReactNode;
}

/** The running game, the same on one phone or several: turn bar, board, cowries, scores and rules. */
export function ChowkaTable({ game, scene, cast, ready, waitLabel, soundOn, onSound, onThrow, onPawn, notice, whenOver, children }: Props) {
  const { locale, t } = useApp();
  const turn = scene?.by ?? game.turn;
  const seat = game.seats[turn]!;
  const canThrow = ready && game.phase === "throw";
  const canMove = ready && game.phase === "move" && game.shells !== null;
  const shown = { ...game, turn, pawns: scene?.pawns ?? game.pawns };
  const thrower = game.shells ? (scene?.by ?? (game.phase === "move" ? game.turn : game.noteBy)) : game.turn;
  return (
    <>
      <PlayHeader k="chowkaTitle"><SoundToggle on={soundOn} onChange={onSound} /></PlayHeader>
      <TurnBar icon={<PawnMark seat={seat} className="size-9 shrink-0" />} strong={ready} {...caption(locale, cast, game, scene)} />
      {notice}
      <ChowkaBoard
        state={shown}
        movable={canMove ? movablePawns(game, throwValue(game.shells!)) : []}
        names={cast.names}
        scene={scene}
        onPawn={(pawn) => { wakeSound(); onPawn(pawn); }}
      />
      {game.phase === "over" && !scene ? (
        whenOver
      ) : (
        <ThrowRow
          shells={game.shells}
          tossing={scene?.kind === "toss"}
          thrower={cast.names[thrower]!}
          seat={seat}
          label={canThrow ? t("chowkaThrow") : waitLabel}
          disabled={!canThrow}
          onPress={() => { wakeSound(); onThrow(); }}
        />
      )}
      <ScoreRow state={shown} names={cast.names} />
      {children}
      <GameRules rules={RULES} />
    </>
  );
}
