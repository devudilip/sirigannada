"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/PageTitle";
import { GameRules } from "@/features/games/components/GameRules";
import { PlayHeader } from "@/features/games/components/PlayHeader";
import { choosePit } from "../lib/ai";
import { legalPits, newGame, play, sow, type GameState, type Player } from "../lib/game";
import { RULES } from "../lib/rules";
import { DEFAULT_SESSION, loadSession, saveSession, type Session } from "../lib/session";
import { text } from "../lib/text";
import { usePlayback } from "../lib/usePlayback";
import { AliguliBoard } from "./AliguliBoard";
import { AliguliSetup } from "./AliguliSetup";
import { AliguliStatus } from "./AliguliStatus";

const PHONE_DELAY_MS = 700;

/** The turn just played: who, how much, and the score before it, shown while its seeds are still moving. */
export interface LastTurn {
  by: Player;
  taken: number;
  wonBefore: readonly [number, number];
}

/** ಅಳಿಗುಳಿ ಮಣೆ against the phone or a friend. The running game is kept on the device. */
export function AliguliGame() {
  const { locale, t } = useApp();
  const [session, setSession] = useState<Session>(DEFAULT_SESSION);
  const [loaded, setLoaded] = useState(false);
  const [last, setLast] = useState<LastTurn | null>(null);
  /** Positions before each of the person's own turns, for undo. */
  const [past, setPast] = useState<readonly GameState[]>([]);
  const { frame, start, stop } = usePlayback();
  const { game, mode, level } = session;
  const phoneTurn = game !== null && game.outcome === null && mode === "phone" && game.turn === 1;
  const playing = frame !== null;

  useEffect(() => {
    setSession(loadSession());
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) saveSession(session);
  }, [loaded, session]);

  const take = (from: GameState, pit: number) => {
    const turn = sow(from.pits, pit);
    setLast({ by: from.turn, taken: turn.taken, wonBefore: from.won });
    start(turn.frames);
    setSession((s) => ({ ...s, game: play(from, pit) }));
  };

  useEffect(() => {
    if (!phoneTurn || playing || !game) return;
    const timer = setTimeout(() => {
      const pit = choosePit(game, level);
      if (pit !== null) take(game, pit);
    }, PHONE_DELAY_MS);
    return () => clearTimeout(timer);
    // `take` only calls state setters, so it need not restart the timer.
  }, [phoneTurn, playing, game, level]);

  const setGame = (next: GameState | null) => {
    stop();
    setLast(null);
    setSession((s) => ({ ...s, game: next }));
  };

  if (!game) {
    const begin = () => {
      setPast([]);
      setGame({ ...newGame(), turn: mode === "phone" && session.first === "phone" ? 1 : 0 });
    };
    return (
      <>
        <PageTitle k="aliguliTitle" sub="aliguliSub" />
        <AliguliSetup session={session} onChange={(patch) => setSession((s) => ({ ...s, ...patch }))} onStart={begin} />
        <div className="mt-8"><GameRules rules={RULES} open /></div>
      </>
    );
  }

  const names: [string, string] = mode === "phone"
    ? [text(locale, "me"), text(locale, "phone")]
    : [text(locale, "player", { n: 1 }), text(locale, "player", { n: 2 })];
  const yours = !phoneTurn && !playing && game.outcome === null;
  const won = playing && last ? last.wonBefore : game.won;
  const undo = () => {
    const previous = past.at(-1);
    if (!previous) return;
    setPast(past.slice(0, -1));
    setGame(previous);
  };
  const score = (player: Player) => (
    <p className="my-2 flex justify-between text-base text-ink">
      <span className="font-semibold">{names[player]}</span>
      <span>{text(locale, "seeds", { n: won[player] })}</span>
    </p>
  );

  return (
    <>
      <PlayHeader k="aliguliTitle" />
      <AliguliStatus game={game} frame={frame} last={last} names={names} friends={mode === "friends"} />
      {score(1)}
      <AliguliBoard
        pits={frame?.pits ?? game.pits}
        frame={frame}
        playable={yours ? legalPits(game.pits, game.turn) : []}
        names={names}
        onPit={(pit) => {
          setPast((p) => [...p, game]);
          take(game, pit);
        }}
      />
      {score(0)}
      <div className="mt-4 mb-6 flex flex-wrap gap-3">
        <Button variant={game.outcome !== null && !playing ? "primary" : "secondary"} onClick={() => setGame(null)}>{t("boardNewGame")}</Button>
        {playing ? (
          <Button variant="secondary" onClick={stop}>{text(locale, "skip")}</Button>
        ) : (
          <Button variant="secondary" disabled={past.length === 0 || phoneTurn} onClick={undo}>{t("boardUndo")}</Button>
        )}
      </div>
      <GameRules rules={RULES} />
    </>
  );
}
