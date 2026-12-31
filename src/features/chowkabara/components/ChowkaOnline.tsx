"use client";

import { useApp } from "@/components/providers/AppProviders";
import { OnlineGame } from "@/features/online/components/OnlineGame";
import type { OnlineInfo, TableProps } from "@/features/online/lib/ui";
import { useFeed } from "@/features/online/lib/useFeed";
import { onlineCast } from "../lib/captions";
import type { GameState } from "../lib/game";
import { CHOWKA, scenesOf, type ChowkaAction } from "../lib/online";
import { wakeSound } from "../lib/sound";
import { text } from "../lib/text";
import { useScenes } from "../lib/useScenes";
import { useSoundOn } from "../lib/useSoundOn";
import { ChowkaTable } from "./ChowkaTable";

function Table(props: TableProps<GameState, ChowkaAction>) {
  const { game, you, open, onAct, notice, whenOver, children } = props;
  const { locale } = useApp();
  const [soundOn, setSoundOn] = useSoundOn();
  const { scene, start } = useScenes(soundOn);
  useFeed(props, scene !== null, (before, action, after) => start(scenesOf(before, action, after)));
  const cast = onlineCast(locale, you, game.seats.length);
  const ready = open && scene === null;
  const by = scene?.by ?? game.turn;
  return (
    <ChowkaTable
      game={game}
      scene={scene}
      cast={cast}
      ready={ready}
      waitLabel={ready ? text(locale, "pickPawn") : by === you ? text(locale, "wait") : text(locale, "turnOther", { name: cast.names[by]! })}
      soundOn={soundOn}
      onSound={setSoundOn}
      onThrow={() => onAct({ kind: "throw" })}
      onPawn={(pawn) => onAct({ kind: "move", pawn })}
      notice={notice}
      whenOver={whenOver}
    >
      {children}
    </ChowkaTable>
  );
}

const INFO: OnlineInfo<GameState, ChowkaAction> = {
  kind: "chowkabara",
  title: "chowkaTitle",
  engine: CHOWKA,
  names: (locale, you, count) => onlineCast(locale, you, count).names,
  onEnter: wakeSound,
  Table,
};

/** ಚೌಕಾಬಾರ for 2–4 people, each on their own phone. */
export const ChowkaOnline = () => <OnlineGame info={INFO} />;
