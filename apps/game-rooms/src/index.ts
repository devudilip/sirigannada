import { CLOSE_LIMIT, CODE_ALPHABET, CODE_LENGTH, isCode } from "../../../src/features/online/lib/protocol";
import { GameRoom } from "./GameRoom";
import { isLimit } from "./limit";
import { readOpenRequest } from "./openRequest";

export { GameRoom };

export interface Env {
  ROOMS: DurableObjectNamespace<GameRoom>;
  CREATE_LIMIT: RateLimit;
  /** "1" under `npm run dev`: pages on this machine may connect. */
  DEV?: string;
  /** Shortens the life of a room in tests; ignored outside `DEV`. */
  ROOM_LIFE_MS?: string;
  /** "10-14": the 10th to 14th saves of each room fail as if the free plan had run out. Tests only. */
  SIMULATE_LIMIT?: string;
}

const SITE = /^https:\/\/(www\.sirigannada\.in|[a-z0-9-]+\.sirigannada\.pages\.dev|sirigannada\.pages\.dev)$/;
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1|[a-z0-9]+\.localhost)(:\d+)?$/;

function allowed(origin: string | null, env: Env): origin is string {
  return origin !== null && (SITE.test(origin) || (env.DEV === "1" && LOCAL.test(origin)));
}

function newCode(): string {
  // 31 letters do not divide 256: throwing away the last few bytes keeps every letter equally likely.
  const limit = 256 - (256 % CODE_ALPHABET.length);
  let code = "";
  while (code.length < CODE_LENGTH) {
    for (const byte of crypto.getRandomValues(new Uint8Array(CODE_LENGTH))) {
      if (byte < limit && code.length < CODE_LENGTH) code += CODE_ALPHABET[byte % CODE_ALPHABET.length];
    }
  }
  return code;
}

/** The room itself cannot answer once the free plan has run out, so its door does. */
function limitedSocket(): Response {
  const { 0: client, 1: server } = new WebSocketPair();
  server.accept();
  server.send(JSON.stringify({ t: "error", code: "limit" }));
  server.close(CLOSE_LIMIT);
  return new Response(null, { status: 101, webSocket: client });
}

/** POST /rooms opens a room; GET /rooms/<code> with an upgrade joins its socket. GET /health says the server is up. */
export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);
    const origin = request.headers.get("Origin");
    if (!allowed(origin, env)) return new Response("Not allowed", { status: 403 });
    const cors = { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "POST", "Access-Control-Max-Age": "86400", Vary: "Origin" };
    const reply = (status: number, body: object) => Response.json(body, { status, headers: cors });

    if (pathname === "/health") return reply(200, { ok: true });

    if (pathname === "/rooms") {
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
      if (request.method !== "POST") return reply(405, { error: "method" });
      const { success } = await env.CREATE_LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") ?? "local" });
      if (!success) return reply(429, { error: "busy" });
      const wanted = readOpenRequest(await request.json().catch(() => null));
      if (!wanted) return reply(400, { error: "bad" });
      try {
        for (let attempt = 0; attempt < 5; attempt++) {
          const code = newCode();
          if (await env.ROOMS.get(env.ROOMS.idFromName(code)).open(wanted)) return reply(201, { code });
        }
      } catch (error) {
        if (isLimit(error)) return reply(503, { error: "limit" });
        throw error;
      }
      return reply(503, { error: "busy" });
    }

    const code = /^\/rooms\/([^/]+)$/.exec(pathname)?.[1];
    if (!code || !isCode(code)) return reply(404, { error: "gone" });
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") return reply(426, { error: "upgrade" });
    try {
      return await env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(request);
    } catch (error) {
      if (isLimit(error)) return limitedSocket();
      throw error;
    }
  },
} satisfies ExportedHandler<Env>;
