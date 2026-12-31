"use client";

import { useEffect, useRef, useState } from "react";
import { RoomConnection, type Status } from "./connection";
import type { ClientMessage, GameKind, Refusal, ServerMessage } from "./protocol";
import { newToken, saveToken, serverUnwell, socketUrl, tokenFor } from "./rooms";
import { receivePlay, receiveRoom, showNext, type Table } from "./table";

/** One room as this phone sees it: the table, the state of the line, and a way to send. */
export function useRoom<G, A>(kind: GameKind, code: string) {
  const [table, setTable] = useState<Table<G, A> | null>(null);
  const [status, setStatus] = useState<Status>("connecting");
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  /** An action sent but not yet heard back: no second one until then. */
  const [sending, setSending] = useState(false);
  const line = useRef<RoomConnection | null>(null);
  /** Ahead of the drawn table when several messages arrive at once. */
  const latest = useRef<Table<G, A> | null>(null);

  const put = (next: Table<G, A>) => {
    latest.current = next;
    setTable(next);
  };

  useEffect(() => {
    const connection = new RoomConnection({
      url: socketUrl(code),
      token: tokenFor(code),
      probe: serverUnwell,
      onStatus: (next) => {
        setStatus(next);
        if (next !== "open") setSending(false);
      },
      onMessage: (raw) => {
        const message = raw as ServerMessage<G, A>;
        setSending(false);
        if (message.t === "error") {
          if (message.code !== "refused") setRefusal(message.code);
        } else if (message.t === "room") {
          if (message.you !== null) setRefusal(null);
          put(receiveRoom(latest.current, message));
        } else if (latest.current) {
          const next = receivePlay(latest.current, message);
          if (next) put(next);
          else connection.resync();
        }
      },
    });
    line.current = connection;
    const check = () => {
      if (document.visibilityState === "visible") connection.check();
    };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    window.addEventListener("pageshow", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("online", check);
      window.removeEventListener("pageshow", check);
      connection.stop();
      line.current = null;
      latest.current = null;
    };
  }, [code]);

  return {
    table,
    status,
    refusal,
    sending,
    /** Moves on to the next action waiting to be shown, if there is one. */
    next: () => {
      const shown = latest.current && showNext(latest.current);
      if (shown) put(shown.table);
      return shown;
    },
    join: () => {
      const token = tokenFor(code) ?? newToken();
      saveToken(code, token, kind);
      line.current?.join(token);
    },
    send: (message: ClientMessage) => {
      const sent = line.current?.send(message) ?? false;
      if (sent && message.t === "act") setSending(true);
      return sent;
    },
  };
}
