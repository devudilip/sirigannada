import type { ComponentType, ReactNode } from "react";
import type { StringKey } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import type { Engine } from "./engine";
import type { GameKind } from "./protocol";

/** What a game's table is given once the game has begun. It is made afresh when the screen skips to another position. */
export interface TableProps<G, A> {
  game: G;
  /** The person's seat, or null when only watching. */
  you: number | null;
  names: readonly string[];
  /** The person may act, as soon as nothing is being played back. */
  open: boolean;
  /** Actions still to be shown after this one. */
  waiting: number;
  next: () => { before: G; action: A; after: G } | null;
  onAct: (action: A) => void;
  /** Shown above the board. */
  notice: ReactNode;
  /** Shown once the game is over and played back. */
  whenOver: ReactNode;
  children: ReactNode;
}

/** All that the online screens need to know about one game. */
export interface OnlineInfo<G, A> {
  kind: GameKind;
  title: StringKey;
  engine: Engine<G, A>;
  names: (locale: Locale, you: number | null, count: number) => readonly string[];
  /** Asked when making a link: does the opener sit first or last? */
  order?: (locale: Locale) => { legend: string; first: string; last: string };
  /** Called on the tap that opens, joins or restarts a game: browsers allow sound only after one. */
  onEnter?: () => void;
  Table: ComponentType<TableProps<G, A>>;
}
