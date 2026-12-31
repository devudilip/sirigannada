"use client";

import { useApp } from "@/components/providers/AppProviders";
import { text } from "../lib/text";
import type { OnlineInfo } from "../lib/ui";
import { OnlineForm } from "./OnlineForm";
import { OnlineTitle } from "./OnlineTitle";

/** The online page without a room: make a link here. */
export function OnlineOpen<G, A>({ info, onOpen }: { info: OnlineInfo<G, A>; onOpen: (code: string) => void }) {
  const { locale } = useApp();
  return (
    <>
      <OnlineTitle kind={info.kind} title={info.title} sub={text(locale, "onlineSub")} />
      <OnlineForm info={info} onOpen={onOpen} />
    </>
  );
}
