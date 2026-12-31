"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/PageTitle";
import { GameRules } from "@/features/games/components/GameRules";
import { PlayHeader } from "@/features/games/components/PlayHeader";
import { OnlineLink } from "@/features/online/components/OnlineLink";
import type { StringKey } from "@/lib/i18n";
import { chooseMove } from "../lib/ai";
import { applyMove, newGame, type GameState } from "../lib/game";
import { RULES } from "../lib/rules";
import { DEFAULT_SESSION, loadSession, saveSession, type Session } from "../lib/session";
import { usePieces } from "../lib/usePieces";
import { GoatCount } from "./GoatCount";
import { HuliBoard } from "./HuliBoard";
import { HuliSetup } from "./HuliSetup";

const PHONE_DELAY_MS = 500;

/** ಆಡು ಹುಲಿ ಆಟ against the phone or a friend. Works offline; the running game is kept on the device. */
export function HuliGame() {
  const t = useT();
  const [session, setSession] = useState<Session>(DEFAULT_SESSION);
  const [loaded, setLoaded] = useState(false);
  /** Positions before each of the person's own moves, for undo. */
  const [past, setPast] = useState<readonly GameState[]>([]);
  const { game, mode, level } = session;
  const phoneTurn = game !== null && !game.outcome && mode !== "friends" && game.turn !== mode;

  useEffect(() => {
    setSession(loadSession());
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) saveSession(session);
  }, [loaded, session]);

  useEffect(() => {
    if (!phoneTurn || !game) return;
    const timer = setTimeout(() => {
      const move = chooseMove(game, level);
      if (move) setSession((s) => (s.game === game ? { ...s, game: applyMove(game, move) } : s));
    }, PHONE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [phoneTurn, game, level]);

  const setGame = (next: GameState | null) => {
    setSession((s) => ({ ...s, game: next }));
  };

  const { selected, targets, placing, onPoint } = usePieces(game, (move) => {
    if (!game) return;
    setPast((p) => [...p, game]);
    setGame(applyMove(game, move));
  });

  if (!game) {
    return (
      <>
        <PageTitle k="huliTitle" sub="huliSub" />
        <OnlineLink kind="aaduhuli" />
        <HuliSetup session={session} onChange={(patch) => setSession((s) => ({ ...s, ...patch }))} onStart={() => { setPast([]); setGame(newGame()); }} />
        <div className="mt-8"><GameRules rules={RULES} open /></div>
      </>
    );
  }

  const undo = () => {
    const previous = past.at(-1);
    if (!previous) return;
    setPast(past.slice(0, -1));
    setGame(previous);
  };

  return (
    <>
      <PlayHeader k="huliTitle" />
      <div aria-live="polite" className="mb-3 min-h-14">
        <p className="text-lg font-semibold text-ink">{t(statusKey(game, session))}</p>
        {!game.outcome && !phoneTurn && <p className="text-sm text-secondary">{t(placing ? "huliPlaceHint" : "huliMoveHint")}</p>}
      </div>
      <HuliBoard state={game} selected={selected} targets={targets} disabled={phoneTurn || game.outcome !== null} onPoint={onPoint} />
      <GoatCount game={game} />
      <div className="mt-4 mb-6 flex gap-3">
        <Button variant={game.outcome ? "primary" : "secondary"} onClick={() => setGame(null)}>{t("boardNewGame")}</Button>
        <Button variant="secondary" disabled={past.length === 0 || phoneTurn} onClick={undo}>{t("boardUndo")}</Button>
      </div>
      <GameRules rules={RULES} />
    </>
  );
}

function statusKey(game: GameState, { mode }: Session): StringKey {
  if (game.outcome === "draw") return "huliDraw";
  if (game.outcome) return game.outcome === "goats" ? "huliGoatsWin" : "huliTigersWin";
  if (mode === "friends") return game.turn === "goats" ? "huliGoatsTurn" : "huliTigersTurn";
  return game.turn === mode ? "boardYourTurn" : "boardPhoneTurn";
}
