"use client";

import { useT } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { ChoiceRow } from "@/features/games/components/ChoiceRow";
import type { Mode, Session } from "../lib/session";

/** Choices before a game: the phone or a friend, which side, and how clever the phone is. */
export function HuliSetup({ session, onChange, onStart }: { session: Session; onChange: (patch: Partial<Session>) => void; onStart: () => void }) {
  const t = useT();
  const friends = session.mode === "friends";
  return (
    <div className="flex flex-col gap-5">
      <ChoiceRow
        legend={t("boardOpponent")}
        value={friends ? "friends" : "phone"}
        onChange={(v) => onChange({ mode: v === "friends" ? "friends" : "goats" })}
        choices={[{ value: "phone", label: t("boardVsPhone") }, { value: "friends", label: t("boardVsFriend") }]}
      />
      {!friends && (
        <>
          <ChoiceRow<Mode>
            legend={t("huliSide")}
            value={session.mode}
            onChange={(mode) => onChange({ mode })}
            choices={[{ value: "goats", label: t("huliGoats") }, { value: "tigers", label: t("huliTigers") }]}
          />
          <ChoiceRow
            legend={t("boardLevel")}
            value={session.level}
            onChange={(level) => onChange({ level })}
            choices={[{ value: "easy", label: t("boardEasy") }, { value: "medium", label: t("boardMedium") }, { value: "hard", label: t("boardHard") }]}
          />
        </>
      )}
      <Button size="lg" onClick={onStart} className="self-start">
        {t("boardStart")}
      </Button>
    </div>
  );
}
