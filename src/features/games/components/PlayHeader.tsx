"use client";

import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import { ChevronLeftIcon } from "@/components/icons";
import { useT } from "@/components/providers/AppProviders";
import type { StringKey } from "@/lib/i18n";

/** One-row title for a running board game, so the board and its controls fit on a phone screen. */
export function PlayHeader({ k, children }: { k: StringKey; children?: ReactNode }) {
  const t = useT();
  // The setup screen may have been scrolled to reach its start button; the game must open with whose turn it is in view.
  // Braces matter: newer browsers return a promise from scrollTo, which React would take for a cleanup function.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="-mt-5 mb-2 flex items-center gap-1">
      <Link href="/games" aria-label={t("navGames")} className="-ml-3 inline-flex size-11 items-center justify-center text-ink hover:bg-elevated">
        <ChevronLeftIcon size={22} />
      </Link>
      <h1 className="text-xl font-bold leading-tight text-ink">{t(k)}</h1>
      {children && <div className="ml-auto">{children}</div>}
    </div>
  );
}
