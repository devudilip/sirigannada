"use client";

import Link from "next/link";
import { ChevronLeftIcon } from "@/components/icons";
import { useApp } from "@/components/providers/AppProviders";
import type { StringKey } from "@/lib/i18n";
import type { GameKind } from "../lib/protocol";
import { GAME_PATHS } from "../lib/rooms";
import { text } from "../lib/text";

/** Title of the online screens that come before the board. */
export function OnlineTitle({ kind, title, sub }: { kind: GameKind; title: StringKey; sub: string }) {
  const { locale, t } = useApp();
  return (
    <div className="mb-5">
      <Link href={GAME_PATHS[kind]} aria-label={t(title)} className="-ml-3 inline-flex size-11 items-center justify-center text-ink hover:bg-elevated">
        <ChevronLeftIcon size={22} />
      </Link>
      <h1 className="text-2xl font-bold leading-tight text-ink">{t(title)}</h1>
      <p className="text-base font-semibold text-accent-strong">{text(locale, "online")}</p>
      <p className="mt-1 text-base text-secondary">{sub}</p>
    </div>
  );
}
