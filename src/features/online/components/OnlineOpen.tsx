"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { ChoiceRow } from "@/features/games/components/ChoiceRow";
import type { Capacity } from "../lib/protocol";
import { lastRoom, openRoom, type OpenFailure } from "../lib/rooms";
import { text } from "../lib/text";
import type { OnlineInfo } from "../lib/ui";
import { LimitNotice } from "./LimitNotice";
import { OnlineTitle } from "./OnlineTitle";

/** Choose how many will play, or who starts, and make the link. */
export function OnlineOpen<G, A>({ info: { kind, title, engine, order, onEnter }, onOpen }: { info: OnlineInfo<G, A>; onOpen: (code: string) => void }) {
  const { locale, t } = useApp();
  const [players, setPlayers] = useState<Capacity>(engine.sizes[0]!);
  const [place, setPlace] = useState<"first" | "last">("first");
  const [state, setState] = useState<"idle" | "opening" | OpenFailure>("idle");
  const [last, setLast] = useState<string | null>(null);
  useEffect(() => setLast(lastRoom(kind)), [kind]);
  const seats = order?.(locale);
  const open = async () => {
    onEnter?.();
    setState("opening");
    const result = await openRoom({ kind, players, last: place === "last" });
    if ("code" in result) onOpen(result.code);
    else setState(result.failed);
  };
  return (
    <>
      <OnlineTitle kind={kind} title={title} sub={text(locale, "onlineSub")} />
      {(state === "limited" || state === "unwell") && <LimitNotice kind={kind} sure={state === "limited"} kept={false} />}
      <div className="flex flex-col gap-5">
        {engine.sizes.length > 1 && (
          <ChoiceRow
            legend={t("chowkaPlayers")}
            value={String(players)}
            onChange={(n) => setPlayers(Number(n) as Capacity)}
            choices={engine.sizes.map((n) => ({ value: String(n), label: String(n) }))}
          />
        )}
        {seats && (
          <ChoiceRow legend={seats.legend} value={place} onChange={setPlace} choices={[{ value: "first", label: seats.first }, { value: "last", label: seats.last }]} />
        )}
        <Button size="lg" className="self-start" disabled={state === "opening"} onClick={open}>
          {text(locale, state === "opening" ? "opening" : "openRoom")}
        </Button>
        {last && <Button variant="secondary" className="self-start" onClick={() => { onEnter?.(); onOpen(last); }}>{text(locale, "resume")}</Button>}
        <p aria-live="polite" className="text-base text-accent-strong">{state === "offline" ? text(locale, "openFailed") : ""}</p>
        <p className="text-sm text-secondary">{text(locale, "privacyNote")}</p>
      </div>
    </>
  );
}
