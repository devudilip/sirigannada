"use client";

import { useEffect } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { roomLink } from "../lib/rooms";
import { text } from "../lib/text";
import type { OnlineInfo } from "../lib/ui";
import { useRoom } from "../lib/useRoom";
import { LeaveButton } from "./LeaveButton";
import { LimitNotice } from "./LimitNotice";
import { OnlineLobby } from "./OnlineLobby";
import { OnlineTitle } from "./OnlineTitle";
import { QuietPlayer } from "./QuietPlayer";

/** One online game from this player's side: waiting room, then the table. */
export function OnlineRoom<G, A>({ info, code, onExit }: { info: OnlineInfo<G, A>; code: string; onExit: (forget: boolean) => void }) {
  const { locale } = useApp();
  const { kind, title, engine, onEnter, Table } = info;
  const { table, status, refusal, sending, next, join, send } = useRoom<G, A>(kind, code);
  const online = status === "open";
  const room = table?.room;
  // A code typed or pasted onto another game's page.
  const elsewhere = room && room.kind !== kind ? roomLink(room.kind, code) : null;
  useEffect(() => {
    if (elsewhere) window.location.replace(elsewhere);
  }, [elsewhere]);

  const limited = status === "limited" || status === "unwell" ? <LimitNotice kind={kind} sure={status === "limited"} kept={room !== undefined && room.you !== null} /> : null;
  if (refusal === "gone" || (refusal === "full" && !table?.game)) {
    return (
      <>
        <OnlineTitle kind={kind} title={title} sub={text(locale, refusal)} />
        <Button size="lg" onClick={() => onExit(refusal === "gone")}>{text(locale, "newRoom")}</Button>
      </>
    );
  }
  if (!table || !room || elsewhere) {
    return (
      <>
        <OnlineTitle kind={kind} title={title} sub={limited ? "" : text(locale, status === "waiting" ? "reconnecting" : "connecting")} />
        {limited}
      </>
    );
  }

  const offline = online ? null : (limited ?? <p role="status" className="mb-2 rounded-md bg-gold-soft px-3 py-2 text-base font-semibold text-ink">{text(locale, "reconnecting")}</p>);
  const leave = () => {
    send({ t: "leave" });
    onExit(false);
  };
  const { game } = table;
  if (game === null) {
    return (
      <>
        {offline}
        <OnlineLobby room={room} code={code} title={title} online={online} onJoin={() => { onEnter?.(); join(); }} onStart={() => { onEnter?.(); send({ t: "start" }); }} onLeave={leave} />
      </>
    );
  }

  const { you } = room;
  const names = info.names(locale, you, room.seats.length);
  const turn = engine.turn(game);
  const settled = table.queue.length === 0;
  const turnSeat = turn === null ? undefined : room.seats[turn];
  const covered = room.seats.flatMap((seat, i) => (seat.auto && i !== you ? [names[i]] : [])).join(", ");
  return (
    <Table
      // Made afresh after a jump, so that no old playback runs over the new position.
      key={table.jumps}
      game={game}
      you={you}
      names={names}
      open={online && settled && !sending && turn !== null && turn === you}
      waiting={table.queue.length}
      next={next}
      onAct={(action) => send({ t: "act", seq: table.shown, action })}
      notice={
        <>
          {offline}
          {you === null && <p className="mb-2 text-base text-ink">{text(locale, "watching")}</p>}
          {online && settled && you !== null && turn !== null && turn !== you && turnSeat && !turnSeat.auto && (
            <QuietPlayer key={`${table.shown}-${turnSeat.here}`} name={names[turn]!} here={turnSeat.here} onCover={() => send({ t: "nudge" })} />
          )}
        </>
      }
      whenOver={
        <div className="mt-4 mb-6 flex flex-wrap gap-3">
          {you !== null && <Button size="lg" disabled={!online} onClick={() => { onEnter?.(); send({ t: "rematch" }); }}>{text(locale, "again")}</Button>}
          <Button size="lg" variant="secondary" onClick={() => (you === null ? onExit(false) : leave())}>{text(locale, you === null ? "newRoom" : "leave")}</Button>
        </div>
      }
    >
      {covered && <p className="mt-3 text-base text-secondary">{text(locale, "covered", { names: covered })}</p>}
      {turn !== null && you !== null && <LeaveButton onLeave={leave} />}
    </Table>
  );
}
