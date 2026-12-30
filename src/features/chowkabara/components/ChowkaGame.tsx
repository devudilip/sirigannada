"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/PageTitle";
import { GameRules } from "@/features/games/components/GameRules";
import { PlayHeader } from "@/features/games/components/PlayHeader";
import { choosePawn } from "../lib/ai";
import { movablePawns, movePawn, newGame, randomShells, throwShells, throwValue, type GameState } from "../lib/game";
import { RULES } from "../lib/rules";
import { DEFAULT_SESSION, loadSession, saveSession, type Session } from "../lib/session";
import { ChowkaBoard } from "./ChowkaBoard";
import { ChowkaSetup } from "./ChowkaSetup";
import { Cowries } from "./Cowries";
import { ScoreRow } from "./ScoreRow";

const PHONE_DELAY_MS = 800;

/** ಚೌಕಾಬಾರ for 2–4 players: friends passing one phone, or one person against the phone. */
export function ChowkaGame() {
  const t = useT();
  const [session, setSession] = useState<Session>(DEFAULT_SESSION);
  const [loaded, setLoaded] = useState(false);
  const { game, mode } = session;
  const phoneTurn = game !== null && game.phase !== "over" && mode === "phone" && game.turn !== 0;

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
      const next = game.phase === "throw" ? throwShells(game, randomShells()) : movePawn(game, choosePawn(game) ?? 0);
      setSession((s) => (s.game === game ? { ...s, game: next } : s));
    }, PHONE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [phoneTurn, game]);

  const setGame = (next: GameState | null) => setSession((s) => ({ ...s, game: next }));

  if (!game) {
    return (
      <>
        <PageTitle k="chowkaTitle" sub="chowkaSub" />
        <ChowkaSetup session={session} onChange={(patch) => setSession((s) => ({ ...s, ...patch }))} onStart={() => setGame(newGame(session.players))} />
        <div className="mt-8"><GameRules rules={RULES} open /></div>
      </>
    );
  }

  const names = game.seats.map((_, i) => {
    if (mode === "friends") return t("chowkaPlayerN", { n: i + 1 });
    if (i === 0) return t("chowkaYou");
    return game.seats.length === 2 ? t("chowkaPhone") : t("chowkaPhoneN", { n: i });
  });
  const value = game.shells ? throwValue(game.shells) : 0;
  const movable = game.phase === "move" && !phoneTurn ? movablePawns(game, value) : [];

  return (
    <>
      <PlayHeader k="chowkaTitle" />
      <div aria-live="polite" className="mb-3 min-h-14">
        <p className="text-lg font-semibold text-ink">{headline(game, names, phoneTurn, value, t)}</p>
        <p className="text-sm text-secondary">{noteLine(game, names, value, t)}</p>
      </div>
      <ChowkaBoard state={game} movable={movable} names={names} onPawn={(pawn) => setGame(movePawn(game, pawn))} />
      <div className="mt-4 flex min-h-13 items-center justify-between gap-4">
        <Cowries shells={game.shells} />
        {game.phase === "over" ? (
          <Button size="lg" onClick={() => setGame(null)}>{t("boardNewGame")}</Button>
        ) : (
          <Button size="lg" disabled={phoneTurn || game.phase !== "throw"} onClick={() => setGame(throwShells(game, randomShells()))}>{t("chowkaThrow")}</Button>
        )}
      </div>
      <ScoreRow state={game} names={names} />
      {game.phase !== "over" && (
        <Button variant="secondary" className="mt-4 mb-6" onClick={() => setGame(null)}>{t("boardNewGame")}</Button>
      )}
      <GameRules rules={RULES} />
    </>
  );
}

type T = ReturnType<typeof useT>;

function headline(game: GameState, names: readonly string[], phoneTurn: boolean, value: number, t: T): string {
  const name = names[game.turn]!;
  if (game.phase === "over") return t("chowkaWon", { name });
  if (phoneTurn) return t("chowkaTurnOf", { name });
  if (game.phase === "move") return t("chowkaPick", { n: value });
  return names[0] === t("chowkaYou") ? t("boardYourTurn") : t("chowkaTurnOf", { name });
}

/** What just happened: a hit, a lost turn, a pawn home, or simply the last throw. */
function noteLine(game: GameState, names: readonly string[], n: number, t: T): string {
  if (!game.shells || game.phase === "over") return "";
  const name = names[game.noteBy]!;
  if (game.note === "bust") return t("chowkaBust", { name });
  if (game.note === "noMove") return t("chowkaNoMove", { name, n });
  if (game.note === "hit") return t("chowkaHit", { name });
  if (game.note === "home") return t("chowkaHome", { name });
  return game.phase === "move" && game.turn === 0 ? "" : t("chowkaThrew", { name, n });
}
