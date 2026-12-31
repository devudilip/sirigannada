import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONNECT_MS, LIMIT_RETRY_MS, RoomConnection, SILENT_MS, type Socket, type Status } from "./connection";
import { CLOSE_GONE, CLOSE_LIMIT, PING_EVERY_MS } from "./protocol";

class Fake implements Socket {
  readyState = 0;
  onopen: Socket["onopen"] = null;
  onmessage: Socket["onmessage"] = null;
  onclose: Socket["onclose"] = null;
  sent: string[] = [];
  closed = false;
  send(data: string) { this.sent.push(data); }
  close() { this.closed = true; this.readyState = 3; }
  open() { this.readyState = 1; this.onopen?.(); }
  say(data: string) { this.onmessage?.({ data }); }
}

const TOKEN = "a".repeat(32);
const ROOM = '{"t":"room"}';
let sockets: Fake[];
let statuses: Status[];
const make = (token: string | null = TOKEN, probe?: () => Promise<boolean>) =>
  new RoomConnection({ url: "ws://x", token, probe, onMessage: () => {}, onStatus: (s) => statuses.push(s), makeSocket: () => { const s = new Fake(); sockets.push(s); return s; } });
const last = () => sockets.at(-1)!;

beforeEach(() => { vi.useFakeTimers(); sockets = []; statuses = []; });
afterEach(() => vi.useRealTimers());

describe("the line to a room", () => {
  it("takes the same seat after every reconnection", () => {
    make();
    last().open();
    last().say(ROOM);
    last().onclose?.({ code: 1006 });
    expect(statuses.at(-1)).toBe("waiting");
    vi.advanceTimersByTime(500);
    expect(sockets).toHaveLength(2);
    last().open();
    expect(last().sent).toEqual([JSON.stringify({ t: "join", token: TOKEN })]);
  });
  it("does not sit down by itself when only looking", () => {
    const line = make(null);
    last().open();
    expect(last().sent).toEqual(['{"t":"look"}']);
    line.join(TOKEN);
    expect(last().sent).toHaveLength(2);
  });
  it("notices a network that has died without closing", () => {
    make();
    last().open();
    last().say(ROOM);
    vi.advanceTimersByTime(PING_EVERY_MS);
    expect(last().sent.at(-1)).toBe("ping");
    last().say("pong");
    vi.advanceTimersByTime(PING_EVERY_MS + SILENT_MS - 1);
    expect(sockets).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(sockets[0]!.closed).toBe(true);
    expect(statuses.at(-1)).toBe("waiting");
  });
  it("gives a slow network time to connect, then tries afresh", () => {
    make();
    vi.advanceTimersByTime(CONNECT_MS - 1);
    expect(sockets).toHaveLength(1);
    vi.advanceTimersByTime(500);
    expect(sockets).toHaveLength(2);
  });
  it("tries at once when the page is shown again, and only once", () => {
    const line = make();
    for (let i = 0; i < 5; i++) { last().onclose?.({ code: 1006 }); vi.advanceTimersByTime(8000); }
    last().onclose?.({ code: 1006 });
    const before = sockets.length;
    line.check();
    line.check();
    expect(sockets).toHaveLength(before + 1);
    vi.advanceTimersByTime(8000);
    expect(sockets).toHaveLength(before + 1);
  });
  it("stops for good when the room is gone or the page is left", () => {
    make();
    last().onclose?.({ code: CLOSE_GONE });
    const other = make();
    other.stop();
    other.check();
    vi.advanceTimersByTime(100_000);
    expect(sockets).toHaveLength(2);
    expect(statuses.at(-1)).toBe("closed");
  });
  it("says so when the free day is used up, waits longer, and recovers", () => {
    make();
    last().open();
    last().say(ROOM);
    last().say('{"t":"error","code":"limit"}');
    expect(statuses.at(-1)).toBe("limited");
    vi.advanceTimersByTime(LIMIT_RETRY_MS - 1);
    expect(sockets).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(sockets).toHaveLength(2);
    last().onclose?.({ code: CLOSE_LIMIT });
    expect(statuses.at(-1)).toBe("limited");
    vi.advanceTimersByTime(LIMIT_RETRY_MS);
    last().open();
    last().say(ROOM);
    expect(statuses.at(-1)).toBe("open");
    last().onclose?.({ code: 1006 });
    expect(statuses.at(-1)).toBe("waiting");
  });
  it("tells a server that has stopped working from a phone without a network", async () => {
    for (const [unwell, status] of [[true, "unwell"], [false, "waiting"]] as const) {
      make(TOKEN, async () => unwell);
      last().onclose?.({ code: 1006 });
      expect(statuses.at(-1)).toBe("waiting");
      vi.advanceTimersByTime(500);
      last().onclose?.({ code: 1006 });
      await vi.advanceTimersByTimeAsync(0);
      expect(statuses.at(-1)).toBe(status);
    }
  });
  it("sends nothing while the line is down", () => {
    const line = make();
    expect(line.send({ t: "start" })).toBe(false);
    last().open();
    expect(line.send({ t: "start" })).toBe(true);
  });
});
