"use client";

import Link from "next/link";
import { useApp } from "@/components/providers/AppProviders";
import type { GameKind } from "../lib/protocol";
import { GAME_PATHS } from "../lib/rooms";
import { limitEnds, text } from "../lib/text";

const PLAY_HERE = "mt-1 inline-flex min-h-11 items-center font-semibold underline";

interface Props {
  kind: GameKind;
  /** The server told us so. Otherwise it is only the likely reason, and the words say as much. */
  sure: boolean;
  /** There is a game that will be waiting for them. */
  kept: boolean;
  /** Given where the one-phone game is on this same page, so a link to it would do nothing. */
  onPlayHere?: () => void;
}

/** Tells people honestly why online play has stopped, when it returns, and what they can do meanwhile. */
export function LimitNotice({ kind, sure, kept, onPlayHere }: Props) {
  const { locale } = useApp();
  return (
    <div role="status" className="mb-3 rounded-md bg-gold-soft px-4 py-3 text-base text-ink">
      <p className="font-semibold">{text(locale, sure ? "limitTitle" : "unwellTitle")}</p>
      <p className="mt-1">{text(locale, sure ? "limitBody" : "unwellBody", { time: limitEnds(locale) })}</p>
      {kept && <p className="mt-1">{text(locale, "limitKept")}</p>}
      {onPlayHere ? (
        <button type="button" onClick={onPlayHere} className={PLAY_HERE}>{text(locale, "playHere")}</button>
      ) : (
        <Link href={GAME_PATHS[kind]} className={PLAY_HERE}>{text(locale, "playHere")}</Link>
      )}
    </div>
  );
}
