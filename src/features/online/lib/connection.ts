import { CLOSE_GONE, CLOSE_LIMIT, PING, PING_EVERY_MS, PONG, type ClientMessage, type ServerMessage } from "./protocol";

/** `limited`: the server has used up its free day. `unwell`: it is there but does not work, most likely for the same reason. */
export type Status = "connecting" | "open" | "waiting" | "limited" | "unwell" | "closed";

/** The parts of a browser WebSocket used here, so tests can supply their own. */
export interface Socket {
  readyState: number;
  onopen: (() => void) | null;
  onmessage: ((event: { data: unknown }) => void) | null;
  onclose: ((event: { code: number }) => void) | null;
  send(data: string): void;
  close(): void;
}

const OPEN = 1;
const RETRY_MS = [400, 1000, 2000, 4000, 8000];
/** A used-up day lasts until midnight UTC; asking more often only uses up the next one. */
export const LIMIT_RETRY_MS = 5 * 60_000;
/** After this many failures in a row, find out whether it is our server or this phone's network. */
const PROBE_AFTER = 2;
/** No answer to a ping for this long: the network has gone, whatever the socket says. */
export const SILENT_MS = 8_000;
/** Connecting takes several round trips, which a weak signal can make slow. */
export const CONNECT_MS = 20_000;

interface Options {
  url: string;
  /** Null until this person takes a seat. */
  token: string | null;
  onMessage: (message: ServerMessage) => void;
  onStatus: (status: Status) => void;
  /** True if the server can be reached but is not working. */
  probe?: () => Promise<boolean>;
  makeSocket?: (url: string) => Socket;
}

/** Holds one line open to a room: it comes back after a lost network or a locked phone, and takes the same seat again. */
export class RoomConnection {
  private socket: Socket | null = null;
  private token: string | null;
  private tries = 0;
  private stopped = false;
  private trouble: "limited" | "unwell" | null = null;
  private retry: ReturnType<typeof setTimeout> | undefined;
  private pinger: ReturnType<typeof setInterval> | undefined;
  private silence: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly options: Options) {
    this.token = options.token;
    this.connect();
  }

  /** Take a seat, now and after every reconnection. */
  join(token: string): void {
    this.token = token;
    this.send({ t: "join", token });
  }

  /** False if the line is down; nothing is kept to be sent later, since the game may have moved on. */
  send(message: ClientMessage): boolean {
    if (this.socket?.readyState !== OPEN) return false;
    this.socket.send(JSON.stringify(message));
    return true;
  }

  /** Called when the page is shown again or the network returns: check the line at once. */
  check(): void {
    if (this.stopped) return;
    if (this.socket?.readyState === OPEN) this.ping();
    else if (this.retry !== undefined) {
      this.tries = 0;
      this.connect();
    }
  }

  /** Something was missed: joining again brings the whole game back. */
  resync(): void {
    this.send(this.token ? { t: "join", token: this.token } : { t: "look" });
  }

  stop(): void {
    this.stopped = true;
    this.drop();
    this.options.onStatus("closed");
  }

  private connect(): void {
    this.drop();
    if (!this.trouble) this.options.onStatus("connecting");
    const socket = (this.options.makeSocket ?? ((url) => new WebSocket(url) as unknown as Socket))(this.options.url);
    this.socket = socket;
    this.expectAnswer(CONNECT_MS);
    socket.onopen = () => {
      this.send(this.token ? { t: "join", token: this.token } : { t: "look" });
      this.pinger = setInterval(() => this.ping(), PING_EVERY_MS);
    };
    socket.onmessage = ({ data }) => {
      clearTimeout(this.silence);
      this.silence = undefined;
      if (data === PONG || typeof data !== "string") return;
      const message = JSON.parse(data) as ServerMessage;
      if (message.t === "error" && message.code === "limit") return this.lost("limited");
      this.tries = 0;
      this.trouble = null;
      if (message.t !== "error") this.options.onStatus("open");
      this.options.onMessage(message);
    };
    socket.onclose = ({ code }) => {
      if (code === CLOSE_GONE) return this.stop();
      this.lost(code === CLOSE_LIMIT ? "limited" : null);
    };
  }

  private ping(): void {
    if (this.socket?.readyState !== OPEN) return;
    this.socket.send(PING);
    if (this.silence === undefined) this.expectAnswer(SILENT_MS);
  }

  private expectAnswer(within: number): void {
    clearTimeout(this.silence);
    this.silence = setTimeout(() => this.lost(), within);
  }

  private lost(trouble: "limited" | null = null): void {
    if (this.stopped) return;
    this.drop();
    this.trouble = trouble ?? this.trouble;
    this.options.onStatus(this.trouble ?? "waiting");
    const wait = this.trouble ? LIMIT_RETRY_MS : RETRY_MS[Math.min(this.tries, RETRY_MS.length - 1)]!;
    this.tries++;
    this.retry = setTimeout(() => this.connect(), wait);
    if (!this.trouble && this.tries >= PROBE_AFTER) void this.look();
  }

  private async look(): Promise<void> {
    const unwell = (await this.options.probe?.()) ?? false;
    // It may have come back, or been given up, while we were asking.
    if (!unwell || this.stopped || this.tries === 0 || this.trouble) return;
    this.trouble = "unwell";
    this.lost();
  }

  /** Let go of the current socket; its later events must not reach us. */
  private drop(): void {
    clearTimeout(this.retry);
    clearTimeout(this.silence);
    clearInterval(this.pinger);
    this.retry = undefined;
    this.silence = undefined;
    const { socket } = this;
    this.socket = null;
    if (!socket) return;
    socket.onopen = null;
    socket.onmessage = null;
    socket.onclose = null;
    try {
      socket.close();
    } catch {
      // Never opened.
    }
  }
}
