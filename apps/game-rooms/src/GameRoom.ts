import { DurableObject } from "cloudflare:workers";
import { CLOSE_GONE, CLOSE_LIMIT, PING, PING_EVERY_MS, PONG, parseClientMessage, type OpenRequest, type PlayMessage, type Refusal } from "../../../src/features/online/lib/protocol";
import { ROOM_LIFE_MS, act, autoAt, autoPlay, createRoom, join, markSeen, seatOf, view, type Room } from "../../../src/features/online/lib/room";
import type { Env } from "./index";
import { isLimit } from "./limit";

/** Four players, each with a spare tab or a connection that has not timed out yet, and a few onlookers. */
const MAX_SOCKETS = 16;
/** A phone that has lost its network does not say goodbye; it just stops pinging. */
const SILENT_MS = PING_EVERY_MS * 2 + 5_000;
const KEY = "room";
/** Messages that change nothing (nonsense, out of turn) or only repeat a join. A person sends hardly any. */
const MAX_IDLE_MESSAGES = 60;
const IDLE_WINDOW_MS = 10_000;

interface Attached {
  /** Set once the socket has joined with its seat key. */
  token: string | null;
  openedAt: number;
}

/** Chance comes from here, so that no player's phone can choose its throws. */
const random = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32;

/**
 * One room. Between messages it sleeps: sockets stay open, and the room is read back from storage.
 * No step below waits between reading the room and writing it, so two messages cannot cross.
 */
export class GameRoom extends DurableObject<Env> {
  private room: Room | null = null;
  private readonly lifeMs: number;
  /** When the room will next be woken, to save setting it again: on the free plan, writes are the scarce thing. */
  private alarmAt: number | null = null;
  private saves = 0;
  private readonly idle = new WeakMap<WebSocket, { since: number; count: number }>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.lifeMs = env.DEV === "1" && env.ROOM_LIFE_MS ? Number(env.ROOM_LIFE_MS) : ROOM_LIFE_MS;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(PING, PONG));
    void ctx.blockConcurrencyWhile(async () => {
      this.room = (await ctx.storage.get<Room>(KEY)) ?? null;
      this.alarmAt = await ctx.storage.getAlarm();
    });
  }

  /** False if this code is already in use. */
  async open(request: OpenRequest): Promise<boolean> {
    if (this.room) return false;
    this.save(createRoom(request, Date.now()));
    return true;
  }

  override async fetch(): Promise<Response> {
    const { 0: client, 1: server } = new WebSocketPair();
    if (!this.room || this.ctx.getWebSockets().length >= MAX_SOCKETS) {
      server.accept();
      this.refuse(server, this.room ? "full" : "gone");
      server.close(this.room ? 1013 : CLOSE_GONE);
      return new Response(null, { status: 101, webSocket: client });
    }
    this.ctx.acceptWebSocket(server);
    this.attach(server, { token: null, openedAt: Date.now() });
    // Silent until it says who it is: a returning player must not be shown the room as a stranger first.
    return new Response(null, { status: 101, webSocket: client });
  }

  override async webSocketMessage(socket: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    try {
      this.hear(socket, raw);
    } catch (error) {
      this.failed(error);
    }
  }

  private hear(socket: WebSocket, raw: string | ArrayBuffer): void {
    const message = parseClientMessage(raw);
    if ((!message || message.t === "join" || message.t === "look") && this.tooMany(socket)) return;
    if (!message) return this.refuse(socket, "refused");
    if (!this.room) return this.dismiss(socket);
    const now = Date.now();
    if (message.t === "join") {
      const joined = join(this.room, message.token, this.present, now);
      if (!joined) {
        this.refuse(socket, "full");
        return this.send(socket, view(this.room, null, this.present));
      }
      this.attach(socket, { ...this.attached(socket), token: message.token });
      this.save(joined);
      return this.sendRoom();
    }
    const { token } = this.attached(socket);
    const result = token === null ? null : act(this.room, token, message, random, this.present, now);
    // Not their turn, or out of date: showing them where things stand puts their screen right.
    if (!result) {
      if (!this.tooMany(socket)) this.send(socket, view(this.room, token, this.present));
      return;
    }
    const before = this.room;
    this.save(result.room);
    if (result.play) this.sendPlay(before, result.play);
    else this.sendRoom();
  }

  override async webSocketClose(socket: WebSocket, code: number): Promise<void> {
    // 1005 and 1006 only describe a close that had no code; they may not be sent.
    try {
      socket.close(code === 1005 || code === 1006 ? 1000 : code);
    } catch {
      // Already closed.
    }
    this.gone(socket);
  }

  override async webSocketError(socket: WebSocket): Promise<void> {
    this.gone(socket);
  }

  override async alarm(): Promise<void> {
    try {
      await this.wake();
    } catch (error) {
      this.failed(error);
    }
  }

  private async wake(): Promise<void> {
    this.alarmAt = null;
    if (!this.room) return;
    const now = Date.now();
    if (now >= this.room.touchedAt + this.lifeMs) {
      this.room = null;
      for (const socket of this.ctx.getWebSockets()) this.dismiss(socket);
      await this.ctx.storage.deleteAll();
      return;
    }
    const due = autoAt(this.room);
    if (due !== null && now >= due && this.anyoneHere()) {
      const before = this.room;
      const played = autoPlay(before, random, now);
      if (played) {
        this.save(played.room);
        return this.sendPlay(before, played.play);
      }
    }
    this.schedule();
  }

  /** Throws, leaving the room as it was, if it cannot be stored: nothing is sent out that could be lost again. */
  private save(room: Room): void {
    this.saves++;
    const [from, to] = this.env.DEV === "1" && this.env.SIMULATE_LIMIT ? this.env.SIMULATE_LIMIT.split("-").map(Number) : [];
    if (from !== undefined && to !== undefined && this.saves >= from && this.saves <= to) throw new Error("Exceeded free tier (simulated)");
    this.ctx.storage.kv.put(KEY, room);
    this.room = room;
    this.schedule();
  }

  /** The next thing to wake for: a turn to play for someone, or the end of the room. */
  private schedule(): void {
    if (!this.room) return;
    const due = (this.anyoneHere() ? autoAt(this.room) : null) ?? this.room.touchedAt + this.lifeMs;
    // Waking too early does no harm: `alarm` looks at the clock and comes back here.
    if (this.alarmAt !== null && this.alarmAt <= due) return;
    this.alarmAt = due;
    this.ctx.storage.setAlarm(due).catch((error: unknown) => this.failed(error));
  }

  /** Hangs up on a connection that keeps sending messages which lead nowhere. */
  private tooMany(socket: WebSocket): boolean {
    const now = Date.now();
    const seen = this.idle.get(socket);
    const entry = seen && now - seen.since < IDLE_WINDOW_MS ? seen : { since: now, count: 0 };
    entry.count++;
    this.idle.set(socket, entry);
    if (entry.count <= MAX_IDLE_MESSAGES) return false;
    socket.close(1008);
    this.gone(socket);
    return true;
  }

  private gone(socket: WebSocket): void {
    const { token } = this.attached(socket);
    if (!this.room || token === null) return;
    this.attach(socket, { ...this.attached(socket), token: null });
    try {
      this.save(markSeen(this.room, token, Date.now()));
      this.sendRoom();
    } catch (error) {
      if (!isLimit(error)) throw error;
      // Everyone is about to be told; when this one left can go unrecorded.
    }
  }

  private attach(socket: WebSocket, to: Attached): void {
    socket.serializeAttachment(to);
  }

  private attached(socket: WebSocket): Attached {
    return socket.deserializeAttachment() as Attached;
  }

  private alive(socket: WebSocket): boolean {
    if (socket.readyState !== WebSocket.OPEN) return false;
    const pinged = this.ctx.getWebSocketAutoResponseTimestamp(socket)?.getTime() ?? 0;
    return Date.now() - Math.max(pinged, this.attached(socket).openedAt) < SILENT_MS;
  }

  private readonly present = (token: string) => this.ctx.getWebSockets().some((s) => this.attached(s).token === token && this.alive(s));

  private anyoneHere(): boolean {
    return this.room?.seats.some((seat) => !seat.left && this.present(seat.token)) ?? false;
  }

  private sendRoom(): void {
    if (!this.room) return;
    for (const socket of this.ctx.getWebSockets()) this.send(socket, view(this.room, this.attached(socket).token, this.present));
  }

  /** A throw or move, and the seats too when one of them has just come back into play. */
  private sendPlay(before: Room, play: PlayMessage): void {
    for (const socket of this.ctx.getWebSockets()) this.send(socket, play);
    const seatsChanged = before.seats.some((seat, i) => seat.auto !== this.room?.seats[i]?.auto);
    if (seatsChanged) this.sendRoom();
  }

  /** The free plan has run out for today: say so to everyone, and hang up. The game stays as last stored. */
  private failed(error: unknown): void {
    if (!isLimit(error)) throw error;
    this.alarmAt = null;
    for (const socket of this.ctx.getWebSockets()) {
      this.refuse(socket, "limit");
      socket.close(CLOSE_LIMIT);
    }
  }

  private refuse(socket: WebSocket, code: Refusal): void {
    this.send(socket, { t: "error", code });
  }

  private dismiss(socket: WebSocket): void {
    this.refuse(socket, "gone");
    socket.close(CLOSE_GONE);
  }

  private send(socket: WebSocket, message: object): void {
    try {
      socket.send(JSON.stringify(message));
    } catch {
      // It closed a moment ago; `webSocketClose` will tidy up.
    }
  }
}
