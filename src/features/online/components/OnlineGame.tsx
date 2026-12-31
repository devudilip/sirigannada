"use client";

import { useEffect, useState } from "react";
import { codeFromHash, forgetRoom } from "../lib/rooms";
import type { OnlineInfo } from "../lib/ui";
import { OnlineOpen } from "./OnlineOpen";
import { OnlineRoom } from "./OnlineRoom";

/** A game's online page: with a code after `#` it is that room, without one it makes a new link. */
export function OnlineGame<G, A>({ info }: { info: OnlineInfo<G, A> }) {
  /** Undefined until the address has been read, so nothing flashes by. */
  const [code, setCode] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const read = () => setCode(codeFromHash(window.location.hash));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  if (code === undefined) return null;
  const go = (next: string | null) => {
    // Replacing keeps Back leading to the games page, not to a room already left.
    window.history.replaceState(window.history.state, "", next ? `#${next}` : window.location.pathname);
    setCode(next);
  };
  if (code === null) return <OnlineOpen info={info} onOpen={go} />;
  return <OnlineRoom key={code} info={info} code={code} onExit={(forget) => { if (forget) forgetRoom(code); go(null); }} />;
}
