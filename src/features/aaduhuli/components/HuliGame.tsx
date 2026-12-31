"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/PageTitle";
import { GameRules } from "@/features/games/components/GameRules";
import { wakeSound } from "@/features/games/lib/sound";
import { useScenes } from "@/features/games/lib/useScenes";
import { useSoundOn } from "@/features/games/lib/useSoundOn";
import { chooseMove } from "../lib/ai";
import { applyMove, newGame, type GameState, type Move } from "../lib/game";
import { RULES } from "../lib/rules";
import { DEFAULT_SESSION, loadSession, saveSession, type Session } from "../lib/session";
import { moveScenes, type Scene } from "../lib/scenes";
import { playScene } from "../lib/sound";
import { HuliSetup } from "./HuliSetup";
import { HuliTable } from "./HuliTable";

const PHONE_DELAY_MS = 500;

/** ಆಡು ಹುಲಿ ಆಟ against the phone or a friend. Works offline; the running game is kept on the device. */
export function HuliGame() {
  const t = useT();
  const [session, setSession] = useState<Session>(DEFAULT_SESSION);
  const [loaded, setLoaded] = useState(false);
  /** Positions before each of the person's own moves, for undo. */
  const [past, setPast] = useState<readonly GameState[]>([]);
  const [soundOn, setSoundOn] = useSoundOn();
  const { scene, start, stop } = useScenes<Scene>((next) => { if (soundOn) playScene(next); });
  const playing = scene !== null;
  const { game, mode, level } = session;
  const phoneTurn = game !== null && !game.outcome && mode !== "friends" && game.turn !== mode;

  useEffect(() => {
    setSession(loadSession());
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) saveSession(session);
  }, [loaded, session]);

  const setGame = (next: GameState | null) => {
    stop();
    setSession((s) => ({ ...s, game: next }));
  };

  const take = (from: GameState, move: Move) => {
    const next = applyMove(from, move);
    start(moveScenes(from, move, next));
    setSession((s) => ({ ...s, game: next }));
  };

  useEffect(() => {
    if (!phoneTurn || playing || !game) return;
    const timer = setTimeout(() => {
      const move = chooseMove(game, level);
      if (move) take(game, move);
    }, PHONE_DELAY_MS);
    return () => clearTimeout(timer);
    // `take` only calls state setters, so it need not restart the timer.
  }, [phoneTurn, playing, game, level]);

  if (!game) {
    return (
      <>
        <PageTitle k="huliTitle" sub="huliSub" />
        <HuliSetup session={session} onChange={(patch) => setSession((s) => ({ ...s, ...patch }))} onStart={() => { wakeSound(); setPast([]); setGame(newGame()); }} />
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

  const ready = !phoneTurn && !playing && game.outcome === null;
  return (
    <HuliTable
      game={game}
      scene={scene}
      cast={{ you: mode === "friends" ? null : mode, phone: mode !== "friends" }}
      ready={ready}
      soundOn={soundOn}
      onSound={setSoundOn}
      onMove={(move) => {
        setPast((p) => [...p, game]);
        take(game, move);
      }}
    >
      <div className="mt-4 mb-6 flex gap-3">
        <Button variant={game.outcome && !playing ? "primary" : "secondary"} onClick={() => setGame(null)}>{t("boardNewGame")}</Button>
        <Button variant="secondary" disabled={past.length === 0 || phoneTurn || playing} onClick={undo}>{t("boardUndo")}</Button>
      </div>
    </HuliTable>
  );
}
