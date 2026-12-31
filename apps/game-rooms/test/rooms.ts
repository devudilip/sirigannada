import assert from "node:assert/strict";
import { Player, ORIGIN, key, until } from "./player";
import { clearState, startServer } from "./server";

/** Plays against the real server. `npm test` */
const STATE = ".wrangler/test-state";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const results: string[] = [];

async function check(name: string, run: () => Promise<void>): Promise<void> {
  const began = Date.now();
  await run();
  results.push(name);
  console.log(`ok  ${name} (${((Date.now() - began) / 1000).toFixed(1)} s)`);
}

const post = (url: string, body: unknown, origin = ORIGIN) => fetch(`${url}/rooms`, { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify(body) });

async function room(url: string, players: number, kind = "chowkabara"): Promise<{ code: string; host: Player }> {
  const token = key();
  const response = await post(url, { kind, players, token });
  assert.equal(response.status, 201);
  const { code } = (await response.json()) as { code: string };
  return { code, host: new Player(url, code, token) };
}

async function seated(url: string, players: number, kind = "chowkabara"): Promise<{ code: string; all: Player[] }> {
  const { code, host } = await room(url, players, kind);
  await until("host seated", () => host.table?.room.you === 0);
  const all = [host];
  for (let i = 1; i < players; i++) {
    const guest = new Player(url, code, key());
    await until("guest seated", () => guest.table?.room.you === i);
    all.push(guest);
  }
  await until("game begun", () => all.every((p) => p.table?.game));
  return { code, all };
}

const stopAll = (all: Player[]) => all.forEach((p) => p.stop());
const agree = (all: Player[]) => new Set(all.map((p) => JSON.stringify([p.table?.shown, p.table?.game]))).size === 1;
const over = (p: Player) => p.over;
const play = (all: Player[]) => all.forEach((p) => { p.playing = true; p.turn(); });

/** Each group has a server of its own, so the limit on opening rooms counts for each apart. */
async function group(port: number, vars: Record<string, string>, run: (url: string, restart: (whileDown: () => Promise<void>) => Promise<void>) => Promise<void>): Promise<void> {
  const state = `${STATE}-${port}`;
  clearState(state);
  let server = await startServer(port, state, vars);
  try {
    await run(server.url, async (whileDown) => {
      await server.stop();
      await whileDown();
      server = await startServer(port, state, vars);
    });
  } finally {
    await server.stop();
    clearState(state);
  }
}

async function main(url: string): Promise<void> {
  await check("strangers' websites and bad requests are refused", async () => {
    assert.equal((await post(url, { kind: "chowkabara", players: 2, token: key() }, "https://example.com")).status, 403);
    assert.equal((await fetch(`${url}/rooms`)).status, 403);
    assert.equal((await post(url, { kind: "chowkabara", players: 9, token: key() })).status, 400);
    assert.equal((await post(url, { kind: "chowkabara", players: 2, token: "short" })).status, 400);
    assert.equal((await post(url, { kind: "ludo", players: 2, token: key() })).status, 400);
    assert.equal((await post(url, { kind: "aliguli", players: 3, token: key() })).status, 400);
    assert.equal((await fetch(`${url}/health`, { headers: { Origin: ORIGIN } })).status, 200);
    assert.equal((await fetch(`${url}/rooms/nope`, { headers: { Origin: ORIGIN } })).status, 404);
  });

  await check("a link to a room that does not exist says so, and stops trying", async () => {
    const lost = new Player(url, "ZZZZZZ", key());
    await until("gone", () => lost.errors.includes("gone") && lost.status === "closed");
  });

  await check("2, 3 and 4 players finish whole games and agree on every screen", async () => {
    await Promise.all([2, 3, 4].map(async (n) => {
      const { all } = await seated(url, n);
      play(all);
      await until(`${n}-player game over`, () => all.every(over), 60_000);
      assert.ok(agree(all));
      console.log(`    ${n} players: ${all[0]!.table!.shown} throws and moves`);
      stopAll(all);
    }));
  });

  await check("a game survives lines being cut again and again", async () => {
    const { all } = await seated(url, 3);
    play(all);
    let cuts = 0;
    const cutter = setInterval(() => {
      cuts++;
      all[Math.floor(Math.random() * 3)]!.cut();
    }, 60);
    await until("some cuts", () => cuts >= 25 || all.some(over), 30_000);
    clearInterval(cutter);
    await until("game over", () => all.every(over), 60_000);
    assert.ok(cuts > 3, `only ${cuts} cuts`);
    assert.ok(agree(all));
    assert.deepEqual(all.map((p) => p.table!.room.you), [0, 1, 2]);
    stopAll(all);
  });

  await check("cheating and nonsense change nothing", async () => {
    const { all: [a, b] } = await seated(url, 2) as { all: [Player, Player] };
    b.send({ t: "act", seq: 0, action: { kind: "throw" } });
    b.raw("{nonsense");
    b.raw(JSON.stringify({ t: "act", seq: 0, action: { kind: "move", pawn: 99 } }));
    b.raw("x".repeat(5000));
    b.send({ t: "nudge" });
    await wait(300);
    assert.equal(a.table!.shown, 0);
    a.send({ t: "act", seq: 0, action: { kind: "throw" } });
    a.send({ t: "act", seq: 0, action: { kind: "throw" } });
    a.send({ t: "act", seq: 0, action: { kind: "throw" } });
    await until("one throw", () => a.table!.shown === 1);
    await wait(200);
    assert.equal(b.table!.shown, 1);
    assert.ok(!JSON.stringify([...a.received, ...b.received]).includes(a.token));
    stopAll([a, b]);
  });

  await check("a flood of junk is cut off, and the game goes on", async () => {
    const { code, all } = await seated(url, 2);
    const pest = new Player(url, code, key(), false);
    await until("watching", () => !!pest.table);
    let closed = false;
    pest.onCut = () => (closed = true);
    for (let i = 0; i < 100 && !closed; i++) pest.raw("junk");
    await until("cut off", () => closed);
    pest.stop();
    play(all);
    await until("over", () => all.every(over), 60_000);
    assert.ok(agree(all));
    stopAll(all);
  });

  await check("a stranger may watch a full game but not play; the players can play again", async () => {
    const { code, all } = await seated(url, 2);
    const stranger = new Player(url, code, key(), false);
    await until("watching", () => !!stranger.table?.game);
    stranger.sit();
    await until("refused", () => stranger.errors.includes("full"));
    assert.equal(stranger.table!.room.you, null);
    play(all);
    await until("over", () => [...all, stranger].every(over), 60_000);
    assert.ok(agree([...all, stranger]));
    all.forEach((p) => (p.playing = false));
    const seq = all[0]!.table!.shown;
    all[1]!.send({ t: "rematch" });
    all[0]!.send({ t: "rematch" });
    await until("second game", () => all.every((p) => !p.over));
    play(all);
    await until("second over", () => [...all, stranger].every((p) => over(p) && p.table!.shown > seq), 60_000);
    stopAll([...all, stranger]);
  });

  await check("a player who leaves is played for, and can come back to the same seat", async () => {
    const { code, all: [a, b] } = await seated(url, 2) as { code: string; all: [Player, Player] };
    a.send({ t: "leave" });
    a.stop();
    await until("server plays for them", () => b.table!.shown >= 2, 20_000);
    const back = new Player(url, code, a.token);
    await until("same seat", () => back.table?.room.you === 0 && !back.table.room.seats[0]!.auto);
    play([back, b]);
    await until("over", () => over(back) && over(b), 60_000);
    stopAll([back, b]);
  });
}

async function covering(url: string): Promise<void> {
  await check("a phone that dies can be covered after 20 seconds, not before", async () => {
    const { all: [a, b] } = await seated(url, 2) as { all: [Player, Player] };
    a.stop();
    await until("shown as away", () => b.table!.room.seats[0]!.here === false);
    b.send({ t: "nudge" });
    await wait(500);
    assert.equal(b.table!.room.seats[0]!.auto, false);
    await wait(20_000);
    b.send({ t: "nudge" });
    await until("covered", () => b.table!.shown >= 1, 10_000);
    b.stop();
  });
}

async function boards(url: string): Promise<void> {
  await check("ಆಡು ಹುಲಿ and ಅಳಿಗುಳಿ ಮಣೆ finish whole games, and players change places for the next", async () => {
    await Promise.all(["aaduhuli", "aliguli"].map(async (kind) => {
      const { all } = await seated(url, 2, kind);
      play(all);
      await until(`${kind} over`, () => all.every(over), 60_000);
      assert.ok(agree(all));
      console.log(`    ${kind}: ${all[0]!.table!.shown} moves`);
      all[0]!.send({ t: "rematch" });
      await until("places changed", () => all[0]!.table!.room.you === 1 && all[1]!.table!.room.you === 0);
      all[1]!.turn();
      await until("second game under way", () => all.every((p) => p.table!.shown > 5));
      for (let i = 0; i < 4; i++) {
        all[i % 2]!.cut();
        await wait(300);
      }
      await until(`second ${kind} over`, () => all.every(over), 60_000);
      assert.ok(agree(all));
      stopAll(all);
    }));
  });

  await check("the opener may choose to sit last", async () => {
    const token = key();
    const { code } = (await (await post(url, { kind: "aaduhuli", players: 2, token, last: true })).json()) as { code: string };
    const host = new Player(url, code, token);
    await until("seated", () => host.table?.room.you === 0);
    const guest = new Player(url, code, key());
    await until("begun", () => guest.table?.room.you === 0 && host.table?.room.you === 1);
    stopAll([host, guest]);
  });
}

async function limits(url: string): Promise<void> {
  await check("when the free plan runs out everyone is told, and the game goes on from there afterwards", async () => {
    const { all } = await seated(url, 2);
    play(all);
    await until("told of the limit", () => all.every((p) => p.status === "limited"));
    const seq = Math.max(...all.map((p) => p.table!.shown));
    for (let i = 0; i < 20 && !all.every((p) => p.status === "open"); i++) {
      all.forEach((p) => p.check());
      await wait(300);
    }
    await until("both back", () => all.every((p) => p.status === "open"));
    assert.ok(all[0]!.table!.shown >= seq);
    play(all);
    await until("over", () => all.every(over), 60_000);
    assert.ok(agree(all));
    stopAll(all);
  });
}

async function noRooms(url: string): Promise<void> {
  await check("a new link is refused with the reason", async () => {
    const response = await post(url, { kind: "chowkabara", players: 2, token: key() });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: "limit" });
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  });
}

async function restarts(url: string, restart: (whileDown: () => Promise<void>) => Promise<void>): Promise<void> {
  await check("a server restart in the middle of a game loses nothing", async () => {
    const { all } = await seated(url, 2);
    play(all);
    await until("under way", () => all[0]!.table!.shown > 10);
    all.forEach((p) => (p.playing = false));
    await wait(300);
    const seq = all[0]!.table!.shown;
    await restart(() => until("line lost", () => all.every((p) => p.status !== "open"), 40_000));
    await until("both back", () => all.every((p) => p.status === "open"), 40_000);
    assert.equal(all[0]!.table!.shown, seq);
    play(all);
    await until("over", () => all.every(over), 60_000);
    assert.ok(agree(all));
    stopAll(all);
  });

  await check("one address cannot open rooms without end", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 40; i++) statuses.push((await post(url, { kind: "chowkabara", players: 2, token: key() })).status);
    assert.ok(statuses.includes(429), statuses.join());
  });
}

async function expiry(url: string): Promise<void> {
  await check("an unused room is deleted when its time is up", async () => {
    const { code, host } = await room(url, 2);
    await until("seated", () => host.table?.room.you === 0);
    await until("told it is gone", () => host.errors.includes("gone"), 15_000);
    const late = new Player(url, code, host.token);
    await until("gone for good", () => late.errors.includes("gone"));
  });
}

// `npm test -- limits,boards` runs only those.
const GROUPS = [
  ["main", 8801, {}, main],
  ["restarts", 8802, {}, restarts],
  ["expiry", 8803, { ROOM_LIFE_MS: "5000" }, expiry],
  ["covering", 8807, {}, covering],
  ["boards", 8804, {}, boards],
  ["limits", 8805, { SIMULATE_LIMIT: "12-16" }, limits],
  ["noRooms", 8806, { SIMULATE_LIMIT: "1-9" }, noRooms],
] as const;
const only = process.argv[2]?.split(",");
await Promise.all(GROUPS.filter(([name]) => !only || only.includes(name)).map(([, port, vars, run]) => group(port, vars, run)));
console.log(`\n${results.length} checks passed`);
process.exit(0);
