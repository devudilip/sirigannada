"use client";

import { useT } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { ChoiceRow } from "@/features/games/components/ChoiceRow";
import { OpponentSetup } from "@/features/online/components/OpponentSetup";
import type { PlayerCount, Session } from "../lib/session";
import { CHOWKA_ONLINE } from "./ChowkaOnline";

/** Choices before a game: the phone or friends, and how many players. */
export function ChowkaSetup({ session, onChange, onStart }: { session: Session; onChange: (patch: Partial<Session>) => void; onStart: () => void }) {
  const t = useT();
  return (
    <OpponentSetup info={CHOWKA_ONLINE} value={session.mode} onChange={(mode) => onChange({ mode })}>
      <ChoiceRow
        legend={t("chowkaPlayers")}
        value={String(session.players) as "2" | "3" | "4"}
        onChange={(n) => onChange({ players: Number(n) as PlayerCount })}
        choices={[{ value: "2", label: "2" }, { value: "3", label: "3" }, { value: "4", label: "4" }]}
      />
      <Button size="lg" onClick={onStart} className="self-start">
        {t("boardStart")}
      </Button>
    </OpponentSetup>
  );
}
