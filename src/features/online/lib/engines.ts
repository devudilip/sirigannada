import { HULI } from "@/features/aaduhuli/lib/online";
import { ALIGULI } from "@/features/aliguli/lib/online";
import { CHOWKA } from "@/features/chowkabara/lib/online";
import type { Engine } from "./engine";
import type { GameKind } from "./protocol";

/** Every game that can be played in a room. For the server; a page imports only its own game. */
export const ENGINES: Record<GameKind, Engine<unknown, unknown>> = { chowkabara: CHOWKA, aaduhuli: HULI, aliguli: ALIGULI };
