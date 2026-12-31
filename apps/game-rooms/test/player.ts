import { ENGINES } from "../../../src/features/online/lib/engines";
import { RoomConnection, type Socket, type Status } from "../../../src/features/online/lib/connection";
import type { ServerMessage } from "../../../src/features/online/lib/protocol";
import { receivePlay, receiveRoom, showNext, type Table } from "../../../src/features/online/lib/table";

export const ORIGIN = "http://localhost:3000";
export const key = () => crypto.randomUUID().replaceAll("-", "");

// Node's own WebSocket sends headers when asked, which browsers do for themselves.
const connect = (url: string) => new (WebSocket as unknown as new (url: string, options: object) => Socket & { close(): void })(url, { headers: { Origin: ORIGIN } });

/** A player using the same connection and table code as the page, without the pictures. */
export class Player {
  table: Table | null = null;
  status: Status = "connecting";
  errors: string[] = [];
  received: ServerMessage[] = [];
  /** Plays its own turns when true. */
  playing = false;
  onCut = () => {};
  private readonly line: RoomConnection;
  private socket: Socket | null = null;

  constructor(url: string, code: string, readonly token: string, sit = true) {
    this.line = new RoomConnection({
      url: `${url.replace("http", "ws")}/rooms/${code}`,
      token: sit ? token : null,
      onStatus: (s) => { this.status = s; if (s === "waiting") this.onCut(); },
      onMessage: (m) => this.receive(m),
      makeSocket: (u) => (this.socket = connect(u)),
    });
  }

  private receive(message: ServerMessage): void {
    this.received.push(message);
    if (message.t === "error") this.errors.push(message.code);
    else if (message.t === "room") this.table = receiveRoom(this.table, message);
    else if (this.table) {
      const next = receivePlay(this.table, message);
      if (next) this.table = next;
      else this.line.resync();
    }
    this.catchUp();
    this.turn();
  }

  /** Shows everything waiting, checking that each step follows from the one before. */
  private catchUp(): void {
    for (let next = this.table && showNext(this.table); next; next = showNext(next.table)) this.table = next.table;
  }

  get over(): boolean {
    return !!this.table?.game && ENGINES[this.table.room.kind].turn(this.table.game) === null;
  }

  turn(): void {
    const { game, room, shown } = this.table ?? {};
    if (!this.playing || !game || !room) return;
    const engine = ENGINES[room.kind];
    if (engine.turn(game) === room.you && room.you !== null) this.line.send({ t: "act", seq: shown!, action: engine.auto(game) });
  }

  send = (message: Parameters<RoomConnection["send"]>[0]) => this.line.send(message);
  sit = () => this.line.join(this.token);
  stop = () => this.line.stop();
  check = () => this.line.check();
  /** The network drops: the socket closes under the page. */
  cut(): void {
    const socket = this.socket as unknown as { onclose: ((e: { code: number }) => void) | null };
    const lost = socket.onclose;
    (this.socket as Socket).close();
    lost?.({ code: 1006 });
  }
  raw(data: string): void {
    this.socket!.send(data);
  }
}

export async function until(what: string, test: () => boolean, ms = 10_000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error(`Timed out waiting for: ${what}`);
    await new Promise((r) => setTimeout(r, 15));
  }
}
