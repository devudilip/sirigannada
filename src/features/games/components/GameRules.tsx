"use client";

import { useApp } from "@/components/providers/AppProviders";
import type { RulesText } from "../lib/rulesText";

/** Folded "how to play" list; open on the setup screen, closed under a running game. */
export function GameRules({ rules, open = false }: { rules: RulesText; open?: boolean }) {
  const { locale, t } = useApp();
  return (
    <details open={open} className="border-t border-line pt-1">
      <summary className="flex min-h-11 cursor-pointer items-center text-base font-semibold text-accent-strong">{t("boardRules")}</summary>
      <ol className="list-decimal space-y-2 pb-2 pl-5 text-base text-ink">
        {rules.steps.map((step) => (
          <li key={step.en}>{step[locale]}</li>
        ))}
      </ol>
      <p className="text-sm text-muted">{rules.note[locale]}</p>
    </details>
  );
}
