"use client";

import { useApp } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { ChoiceRow } from "@/features/games/components/ChoiceRow";
import type { Session } from "../lib/session";
import { text } from "../lib/text";

/** Choices before a game: the phone or a friend, who starts, and how clever the phone is. */
export function AliguliSetup({ session, onChange, onStart }: { session: Session; onChange: (patch: Partial<Session>) => void; onStart: () => void }) {
  const { locale, t } = useApp();
  return (
    <div className="flex flex-col gap-5">
      <ChoiceRow
        legend={t("boardOpponent")}
        value={session.mode}
        onChange={(mode) => onChange({ mode })}
        choices={[{ value: "phone", label: t("boardVsPhone") }, { value: "friends", label: t("boardVsFriend") }]}
      />
      {session.mode === "phone" && (
        <>
          <ChoiceRow
            legend={text(locale, "first")}
            value={session.first}
            onChange={(first) => onChange({ first })}
            choices={[{ value: "me", label: text(locale, "me") }, { value: "phone", label: text(locale, "phone") }]}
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
