"use client";

import { useApp } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import type { Seat } from "../lib/board";
import { throwValue } from "../lib/game";
import { text } from "../lib/text";
import { Cowries } from "./Cowries";
import { PawnMark } from "./PawnMark";

interface Props {
  shells: readonly boolean[] | null;
  tossing: boolean;
  /** Who threw the shells on show. */
  thrower: string;
  /** Whose turn it is now. */
  seat: Seat;
  label: string;
  disabled: boolean;
  onPress: () => void;
}

/** The shells with the name of whoever threw them, beside a button that carries the mark of whose turn it is. */
export function ThrowRow({ shells, tossing, thrower, seat, label, disabled, onPress }: Props) {
  const { locale } = useApp();
  const caption = shells && !tossing ? text(locale, "shellsValue", { name: thrower, n: throwValue(shells) }) : text(locale, "shellsOf", { name: thrower });
  return (
    <div className="mt-2 flex items-end justify-between gap-3">
      <div>
        <p className="text-sm font-semibold leading-5 text-ink">{caption}</p>
        <Cowries shells={shells} tossing={tossing} />
      </div>
      <Button size="lg" disabled={disabled} onClick={onPress}>
        <PawnMark seat={seat} className="size-6 shrink-0" />
        {label}
      </Button>
    </div>
  );
}
