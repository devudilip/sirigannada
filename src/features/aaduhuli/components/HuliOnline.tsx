"use client";

import { useApp } from "@/components/providers/AppProviders";
import { GameRules } from "@/features/games/components/GameRules";
import { PlayHeader } from "@/features/games/components/PlayHeader";
import { OnlineGame } from "@/features/online/components/OnlineGame";
import { text } from "@/features/online/lib/text";
import type { OnlineInfo, TableProps } from "@/features/online/lib/ui";
import { useFeed } from "@/features/online/lib/useFeed";
import { translate } from "@/lib/i18n";
import type { GameState, Move } from "../lib/game";
import { HULI, SIDES } from "../lib/online";
import { RULES } from "../lib/rules";
import { usePieces } from "../lib/usePieces";
import { GoatCount } from "./GoatCount";
import { HuliBoard } from "./HuliBoard";
import { PieceIcon } from "./PieceIcon";

function Table(props: TableProps<GameState, Move>) {
  const { game, you, names, open, onAct, notice, whenOver, children } = props;
  const { locale, t } = useApp();
  // Nothing to play back: the board itself marks the last move.
  useFeed(props, false, () => {});
  const { selected, targets, placing, onPoint } = usePieces(game, onAct);
  const { outcome, turn } = game;
  const mine = you !== null && SIDES[you] === turn;
  const headline = outcome === "draw" ? "huliDraw" : outcome === "goats" ? "huliGoatsWin" : outcome === "tigers" ? "huliTigersWin" : mine ? "boardYourTurn" : turn === "goats" ? "huliGoatsTurn" : "huliTigersTurn";
  return (
    <>
      <PlayHeader k="huliTitle" />
      {you !== null && (
        <p className="mb-1 flex items-center gap-2 text-base text-ink">
          <PieceIcon kind={you === 0 ? "g" : "t"} className="size-7" />
          <span>{text(locale, "you")}: <span className="font-semibold">{names[you]}</span></span>
        </p>
      )}
      <div aria-live="polite" className="mb-3 min-h-14">
        <p className="text-lg font-semibold text-ink">{t(headline)}</p>
        {!outcome && mine && <p className="text-sm text-secondary">{t(placing ? "huliPlaceHint" : "huliMoveHint")}</p>}
      </div>
      {notice}
      <HuliBoard state={game} selected={selected} targets={targets} disabled={!open} onPoint={onPoint} />
      <GoatCount game={game} />
      {outcome && whenOver}
      {children}
      <GameRules rules={RULES} />
    </>
  );
}

const INFO: OnlineInfo<GameState, Move> = {
  kind: "aaduhuli",
  title: "huliTitle",
  engine: HULI,
  names: (locale) => [translate(locale, "huliGoats"), translate(locale, "huliTigers")],
  order: (locale) => ({ legend: translate(locale, "huliSide"), first: translate(locale, "huliGoats"), last: translate(locale, "huliTigers") }),
  Table,
};

/** ಆಡು ಹುಲಿ ಆಟ for two, each on their own phone. They change sides for the next game. */
export const HuliOnline = () => <OnlineGame info={INFO} />;
