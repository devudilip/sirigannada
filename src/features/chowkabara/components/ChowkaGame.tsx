"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/PageTitle";
import { GameRules } from "@/features/games/components/GameRules";
import { OnlineLink } from "@/features/online/components/OnlineLink";
import { choosePawn } from "../lib/ai";
import { localCast } from "../lib/captions";
import { movePawn, newGame, randomShells, throwShells, type GameState } from "../lib/game";
import { RULES } from "../lib/rules";
import { moveScenes, throwScenes } from "../lib/scenes";
import { DEFAULT_SESSION, loadSession, saveSession, type Session } from "../lib/session";
import { wakeSound } from "../lib/sound";
import { text } from "../lib/text";
import { useScenes } from "../lib/useScenes";
import { useSoundOn } from "../lib/useSoundOn";
import { ChowkaSetup } from "./ChowkaSetup";
import { ChowkaTable } from "./ChowkaTable";

/** Long enough to read whose turn it is before the phone acts. */
const PHONE_DELAY_MS = 900;

/** ಚೌಕಾಬಾರ for 2–4 players on one phone: friends passing it round, or one person against the phone. */
export function ChowkaGame() {
  const { locale, t } = useApp();
  const [session, setSession] = useState<Session>(DEFAULT_SESSION);
  const [loaded, setLoaded] = useState(false);
  const [soundOn, setSoundOn] = useSoundOn();
  const { scene, start, stop } = useScenes(soundOn);
  const { game, mode } = session;
  const phoneTurn = game !== null && game.phase !== "over" && mode === "phone" && game.turn !== 0;
  const playing = scene !== null;

  useEffect(() => {
    setSession(loadSession());
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) saveSession(session);
  }, [loaded, session]);

  const toss = (from: GameState) => {
    const next = throwShells(from, randomShells());
    start(throwScenes(from, next));
    setSession((s) => ({ ...s, game: next }));
  };
  const move = (from: GameState, pawn: number) => {
    const next = movePawn(from, pawn);
    start(moveScenes(from, pawn, next));
    setSession((s) => ({ ...s, game: next }));
  };

  useEffect(() => {
    if (!phoneTurn || playing || !game) return;
    const timer = setTimeout(() => (game.phase === "throw" ? toss(game) : move(game, choosePawn(game) ?? 0)), PHONE_DELAY_MS);
    return () => clearTimeout(timer);
    // `toss` and `move` only call state setters, so they need not restart the timer.
  }, [phoneTurn, playing, game]);

  const setGame = (next: GameState | null) => {
    stop();
    setSession((s) => ({ ...s, game: next }));
  };

  if (!game) {
    return (
      <>
        <PageTitle k="chowkaTitle" sub="chowkaSub" />
        <OnlineLink kind="chowkabara" />
        <ChowkaSetup session={session} onChange={(patch) => setSession((s) => ({ ...s, ...patch }))} onStart={() => { wakeSound(); setGame(newGame(session.players)); }} />
        <div className="mt-8"><GameRules rules={RULES} open /></div>
      </>
    );
  }

  const ready = !phoneTurn && !playing && game.phase !== "over";
  const waitLabel = ready ? text(locale, "pickPawn") : mode === "phone" && (scene?.by ?? game.turn) !== 0 ? text(locale, "phoneTurn") : text(locale, "wait");
  return (
    <ChowkaTable
      game={game}
      scene={scene}
      cast={localCast(locale, mode, game.seats.length)}
      ready={ready}
      waitLabel={waitLabel}
      soundOn={soundOn}
      onSound={setSoundOn}
      onThrow={() => toss(game)}
      onPawn={(pawn) => move(game, pawn)}
      whenOver={<Button size="lg" className="mt-4" onClick={() => setGame(null)}>{t("boardNewGame")}</Button>}
    >
      {(game.phase !== "over" || playing) && <Button variant="secondary" className="mt-4 mb-6" onClick={() => setGame(null)}>{t("boardNewGame")}</Button>}
    </ChowkaTable>
  );
}
