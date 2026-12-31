"use client";

import { useApp } from "@/components/providers/AppProviders";
import { wakeSound } from "@/features/games/lib/sound";
import { useScenes } from "@/features/games/lib/useScenes";
import { useSoundOn } from "@/features/games/lib/useSoundOn";
import { OnlineGame } from "@/features/online/components/OnlineGame";
import { text } from "@/features/online/lib/text";
import type { OnlineInfo, TableProps } from "@/features/online/lib/ui";
import { useFeed } from "@/features/online/lib/useFeed";
import { translate } from "@/lib/i18n";
import type { GameState, Move } from "../lib/game";
import { HULI, SIDES } from "../lib/online";
import { moveScenes, type Scene } from "../lib/scenes";
import { playScene } from "../lib/sound";
import { HuliTable } from "./HuliTable";
import { PieceIcon } from "./PieceIcon";

function Table(props: TableProps<GameState, Move>) {
  const { game, you, names, open, onAct, notice, whenOver, children } = props;
  const { locale } = useApp();
  const [soundOn, setSoundOn] = useSoundOn();
  const { scene, start } = useScenes<Scene>((next) => { if (soundOn) playScene(next); });
  const playing = scene !== null;
  useFeed(props, playing, (before, move, after) => start(moveScenes(before, move, after)));
  return (
    <HuliTable
      game={game}
      scene={scene}
      cast={{ you: you === null ? null : SIDES[you]!, phone: false }}
      ready={open && !playing}
      soundOn={soundOn}
      onSound={setSoundOn}
      onMove={onAct}
      who={you !== null && (
        <p className="mb-1 flex items-center gap-2 text-base text-ink">
          <PieceIcon kind={you === 0 ? "g" : "t"} className="size-7" />
          <span>{text(locale, "you")}: <span className="font-semibold">{names[you]}</span></span>
        </p>
      )}
      notice={notice}
    >
      {game.outcome && !playing && whenOver}
      {children}
    </HuliTable>
  );
}

export const HULI_ONLINE: OnlineInfo<GameState, Move> = {
  kind: "aaduhuli",
  title: "huliTitle",
  engine: HULI,
  names: (locale) => [translate(locale, "huliGoats"), translate(locale, "huliTigers")],
  order: (locale) => ({ legend: translate(locale, "huliSide"), first: translate(locale, "huliGoats"), last: translate(locale, "huliTigers") }),
  onEnter: wakeSound,
  Table,
};

/** ಆಡು ಹುಲಿ ಆಟ for two, each on their own phone. They change sides for the next game. */
export const HuliOnline = () => <OnlineGame info={HULI_ONLINE} />;
