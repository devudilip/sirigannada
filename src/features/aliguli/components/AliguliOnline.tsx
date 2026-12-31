"use client";

import { useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { GameRules } from "@/features/games/components/GameRules";
import { PlayHeader } from "@/features/games/components/PlayHeader";
import { OnlineGame } from "@/features/online/components/OnlineGame";
import { text as onlineText } from "@/features/online/lib/text";
import type { OnlineInfo, TableProps } from "@/features/online/lib/ui";
import { useFeed } from "@/features/online/lib/useFeed";
import { legalPits, sow, type GameState, type Player } from "../lib/game";
import { ALIGULI } from "../lib/online";
import { RULES } from "../lib/rules";
import { text } from "../lib/text";
import { usePlayback } from "../lib/usePlayback";
import { AliguliBoard } from "./AliguliBoard";
import type { LastTurn } from "./AliguliGame";
import { AliguliStatus } from "./AliguliStatus";
import { ScoreLine } from "./ScoreLine";

function Table(props: TableProps<GameState, number>) {
  const { game, open, onAct, notice, whenOver, children } = props;
  const { locale } = useApp();
  const [last, setLast] = useState<LastTurn | null>(null);
  const { frame, start, stop } = usePlayback();
  const playing = frame !== null;
  useFeed(props, playing, (before, pit) => {
    const { taken, frames } = sow(before.pits, pit);
    setLast({ by: before.turn, taken, wonBefore: before.won });
    start(frames);
  });
  const you = props.you as Player | null;
  const names: [string, string] = [props.names[0]!, props.names[1]!];
  const near = you ?? 0;
  const far = near === 0 ? 1 : 0;
  const won = playing && last ? last.wonBefore : game.won;
  return (
    <>
      <PlayHeader k="aliguliTitle" />
      <AliguliStatus game={game} frame={frame} last={last} names={names} you={you} ready={open && !playing} />
      {notice}
      <ScoreLine name={names[far]} seeds={won[far]} />
      <AliguliBoard pits={frame?.pits ?? game.pits} frame={frame} playable={open && !playing ? legalPits(game.pits, game.turn) : []} names={names} near={near} onPit={onAct} />
      <ScoreLine name={names[near]} seeds={won[near]} />
      {playing && <Button variant="secondary" className="mt-4 mr-3" onClick={stop}>{text(locale, "skip")}</Button>}
      {game.outcome !== null && !playing && whenOver}
      {children}
      <GameRules rules={RULES} />
    </>
  );
}

export const ALIGULI_ONLINE: OnlineInfo<GameState, number> = {
  kind: "aliguli",
  title: "aliguliTitle",
  engine: ALIGULI,
  names: (locale, you) => [0, 1].map((i) => (you === null ? text(locale, "player", { n: i + 1 }) : i === you ? text(locale, "me") : onlineText(locale, "friend"))),
  order: (locale) => ({ legend: text(locale, "first"), first: text(locale, "me"), last: onlineText(locale, "friend") }),
  Table,
};

/** ಅಳಿಗುಳಿ ಮಣೆ for two, each on their own phone and with their own row nearest. */
export const AliguliOnline = () => <OnlineGame info={ALIGULI_ONLINE} />;
