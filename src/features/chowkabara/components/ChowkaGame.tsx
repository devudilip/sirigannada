"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/PageTitle";
import { GameRules } from "@/features/games/components/GameRules";
import { PlayHeader } from "@/features/games/components/PlayHeader";
import { choosePawn } from "../lib/ai";
import { caption, playerNames } from "../lib/captions";
import { movablePawns, movePawn, newGame, randomShells, throwShells, throwValue, type GameState } from "../lib/game";
import { RULES } from "../lib/rules";
import { moveScenes, throwScenes } from "../lib/scenes";
import { DEFAULT_SESSION, loadSession, saveSession, type Session } from "../lib/session";
import { loadSoundOn, saveSoundOn, wakeSound } from "../lib/sound";
import { text } from "../lib/text";
import { useScenes } from "../lib/useScenes";
import { ChowkaBoard } from "./ChowkaBoard";
import { ChowkaSetup } from "./ChowkaSetup";
import { ScoreRow } from "./ScoreRow";
import { SoundToggle } from "./SoundToggle";
import { ThrowRow } from "./ThrowRow";
import { TurnBar } from "./TurnBar";

/** Long enough to read whose turn it is before the phone acts. */
const PHONE_DELAY_MS = 900;

/** ಚೌಕಾಬಾರ for 2–4 players: friends passing one phone, or one person against the phone. */
export function ChowkaGame() {
  const { locale, t } = useApp();
  const [session, setSession] = useState<Session>(DEFAULT_SESSION);
  const [loaded, setLoaded] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const { scene, start, stop } = useScenes(soundOn);
  const { game, mode } = session;
  const phoneTurn = game !== null && game.phase !== "over" && mode === "phone" && game.turn !== 0;
  const playing = scene !== null;

  useEffect(() => {
    setSession(loadSession());
    setSoundOn(loadSoundOn());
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
        <ChowkaSetup session={session} onChange={(patch) => setSession((s) => ({ ...s, ...patch }))} onStart={() => { wakeSound(); setGame(newGame(session.players)); }} />
        <div className="mt-8"><GameRules rules={RULES} open /></div>
      </>
    );
  }

  const names = playerNames(locale, mode, game.seats.length);
  const turn = scene?.by ?? game.turn;
  const over = game.phase === "over" && !playing;
  const yours = !phoneTurn && !playing && !over;
  const canThrow = yours && game.phase === "throw";
  const label = canThrow ? t("chowkaThrow") : yours ? text(locale, "pickPawn") : mode === "phone" && turn !== 0 ? text(locale, "phoneTurn") : text(locale, "wait");

  return (
    <>
      <div className="flex items-start justify-between">
        <PlayHeader k="chowkaTitle" />
        <div className="-mt-5"><SoundToggle on={soundOn} onChange={(on) => { wakeSound(); setSoundOn(on); saveSoundOn(on); }} /></div>
      </div>
      <TurnBar seat={game.seats[turn]!} strong={yours} {...caption(locale, mode, game, scene)} />
      <ChowkaBoard
        state={{ ...game, turn, pawns: scene?.pawns ?? game.pawns }}
        movable={yours && game.phase === "move" && game.shells ? movablePawns(game, throwValue(game.shells)) : []}
        names={names}
        scene={scene}
        onPawn={(pawn) => { wakeSound(); move(game, pawn); }}
      />
      {over ? (
        <Button size="lg" className="mt-4" onClick={() => setGame(null)}>{t("boardNewGame")}</Button>
      ) : (
        <ThrowRow
          shells={game.shells}
          tossing={scene?.kind === "toss"}
          thrower={names[game.shells ? (scene?.by ?? (game.phase === "move" ? game.turn : game.noteBy)) : game.turn]!}
          seat={game.seats[turn]!}
          label={label}
          disabled={!canThrow}
          onPress={() => { wakeSound(); toss(game); }}
        />
      )}
      <ScoreRow state={{ ...game, turn, pawns: scene?.pawns ?? game.pawns }} names={names} />
      {!over && <Button variant="secondary" className="mt-4 mb-6" onClick={() => setGame(null)}>{t("boardNewGame")}</Button>}
      <GameRules rules={RULES} />
    </>
  );
}
