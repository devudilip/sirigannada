"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { ChoiceRow } from "@/features/games/components/ChoiceRow";
import { GAME_PATHS } from "../lib/rooms";
import { text } from "../lib/text";
import type { OnlineInfo } from "../lib/ui";
import { OnlineForm } from "./OnlineForm";

interface Props<G, A> {
  info: OnlineInfo<G, A>;
  value: "phone" | "friends";
  onChange: (value: "phone" | "friends") => void;
  /** The one-phone game's other choices and its start button. */
  children: ReactNode;
}

/** The first question before a game: the phone, friends on this phone, or friends online, who are sent a link from here. */
export function OpponentSetup<G, A>({ info, value, onChange, children }: Props<G, A>) {
  const { locale, t } = useApp();
  const router = useRouter();
  const [online, setOnline] = useState(false);
  const choose = (next: "phone" | "friends" | "online") => {
    setOnline(next === "online");
    if (next !== "online") onChange(next);
  };
  return (
    <div className="flex flex-col gap-5">
      <ChoiceRow
        legend={t("boardOpponent")}
        value={online ? "online" : value}
        onChange={choose}
        choices={[{ value: "phone", label: t("boardVsPhone") }, { value: "friends", label: t("boardVsFriend") }, { value: "online", label: text(locale, "online") }]}
      />
      {online ? (
        <div>
          <p className="mb-5 text-base text-secondary">{text(locale, "onlineSub")}</p>
          <OnlineForm info={info} onOpen={(code) => router.push(`${GAME_PATHS[info.kind]}/online#${code}`)} onPlayHere={() => choose("friends")} />
        </div>
      ) : (
        children
      )}
    </div>
  );
}
