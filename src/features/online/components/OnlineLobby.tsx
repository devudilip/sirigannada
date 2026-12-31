"use client";

import { useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import type { StringKey } from "@/lib/i18n";
import { roomLink } from "../lib/rooms";
import type { RoomView } from "../lib/protocol";
import { text } from "../lib/text";
import { OnlineTitle } from "./OnlineTitle";

interface Props {
  room: RoomView;
  code: string;
  title: StringKey;
  online: boolean;
  onJoin: () => void;
  onStart: () => void;
  onLeave: () => void;
}

/** Before the game: send the link, see who has joined, or join. */
export function OnlineLobby({ room, code, title, online, onJoin, onStart, onLeave }: Props) {
  const { locale, t } = useApp();
  const [copied, setCopied] = useState(false);
  const { kind, you, seats, capacity } = room;
  const link = roomLink(kind, code);
  const game = t(title);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      // The link is on the screen and can be selected by hand.
    }
  };
  const share = async () => {
    try {
      await navigator.share({ text: text(locale, "shareText", { game }), url: link });
    } catch {
      // Closed without sending.
    }
  };
  const canShare = typeof navigator.share === "function";
  return (
    <>
      <OnlineTitle kind={kind} title={title} sub={text(locale, you === null ? "joinSub" : "invite", { game })} />
      {you === null ? (
        <Button size="lg" disabled={!online} onClick={onJoin}>{text(locale, "join")}</Button>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="select-all break-all rounded-md border border-line-strong bg-elevated px-3 py-2 text-base text-ink">{link}</p>
          <div className="flex flex-wrap gap-3">
            {canShare && <Button size="lg" onClick={share}>{text(locale, "share")}</Button>}
            <Button size="lg" variant={canShare ? "secondary" : "primary"} onClick={copy}>{text(locale, copied ? "copied" : "copy")}</Button>
          </div>
        </div>
      )}
      <section aria-live="polite" className="mt-6">
        <h2 className="text-base font-semibold text-ink">{text(locale, "joinedCount", { n: seats.length, total: capacity })}</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {Array.from({ length: capacity }, (_, i) => (
            <li key={i} className={`rounded-md border px-3 py-2 text-base ${seats[i] ? "border-line-strong bg-elevated font-semibold text-ink" : "border-line text-secondary"}`}>
              {!seats[i] ? text(locale, "seatEmpty") : i === you ? text(locale, "seatYou", { n: i + 1 }) : text(locale, "playerN", { n: i + 1 })}
            </li>
          ))}
        </ul>
      </section>
      {you !== null && (
        <div className="mt-6 flex flex-wrap gap-3">
          {room.opener && seats.length >= 2 && <Button disabled={!online} onClick={onStart}>{text(locale, "startNow")}</Button>}
          <Button variant="secondary" onClick={onLeave}>{text(locale, "leave")}</Button>
        </div>
      )}
      <p className="mt-6 text-sm text-secondary">{text(locale, "privacyNote")}</p>
    </>
  );
}
