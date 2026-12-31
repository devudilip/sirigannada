"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import { useApp } from "@/components/providers/AppProviders";
import type { GameKind } from "../lib/protocol";
import { GAME_PATHS } from "../lib/rooms";
import { text } from "../lib/text";

/** The way from a one-phone game to its online one. */
export function OnlineLink({ kind }: { kind: GameKind }) {
  const { locale } = useApp();
  return (
    <Link href={`${GAME_PATHS[kind]}/online`} className="mb-6 flex items-center justify-between gap-4 rounded-md border border-line-strong bg-elevated px-4 py-3 hover:border-ink">
      <span>
        <span className="block text-lg font-semibold text-ink">{text(locale, "online")}</span>
        <span className="block text-sm text-secondary">{text(locale, "onlineSub")}</span>
      </span>
      <ArrowRightIcon size={20} className="shrink-0 text-ink" />
    </Link>
  );
}
