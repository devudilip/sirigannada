import { readStorage, writeStorage } from "@/lib/storage";
import { isCode, isToken, type GameKind, type OpenRequest, type Refusal } from "./protocol";

/** The room server (`apps/game-rooms`). `npm run dev` there answers on port 8787. */
export const ROOMS_URL = (process.env.NEXT_PUBLIC_ROOMS_URL ?? (process.env.NODE_ENV === "production" ? "https://play.sirigannada.in" : "http://localhost:8787")).replace(/\/+$/, "");

export const socketUrl = (code: string) => `${ROOMS_URL.replace(/^http/, "ws")}/rooms/${code}`;

/** Each game's own page; its online page is under it. */
export const GAME_PATHS: Record<GameKind, string> = { chowkabara: "/games/chowka-bara", aaduhuli: "/games/aadu-huli", aliguli: "/games/aliguli-mane" };

/** The code is in the part after `#`, which browsers never send to any server or to analytics. */
export const roomLink = (kind: GameKind, code: string) => `${window.location.origin}${GAME_PATHS[kind]}/online#${code}`;

export function codeFromHash(hash: string): string | null {
  const code = hash.replace(/^#/, "").toUpperCase();
  return isCode(code) ? code : null;
}

const KEY = "rooms:1";
const KEEP = 8;
type Saved = [code: string, token: string, kind: GameKind][];

const saved = (): Saved => {
  const rooms = readStorage<Saved>(KEY, []);
  return Array.isArray(rooms) ? rooms.filter((r) => Array.isArray(r) && isToken(r[1])) : [];
};

/** This device's seat key for a room, if it has sat there before. */
export const tokenFor = (code: string): string | null => saved().find(([c]) => c === code)?.[1] ?? null;

/** The last room of this game that this device was in, to go back to after losing the link. */
export const lastRoom = (kind: GameKind): string | null => saved().find(([, , k]) => k === kind)?.[0] ?? null;

export function saveToken(code: string, token: string, kind: GameKind): void {
  writeStorage(KEY, [[code, token, kind], ...saved().filter(([c]) => c !== code)].slice(0, KEEP));
}

export function forgetRoom(code: string): void {
  writeStorage(KEY, saved().filter(([c]) => c !== code));
}

export function newToken(): string {
  return [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Whether the server can be reached but is not working. Once Cloudflare's free daily requests are used
 * up it answers in our server's place, with a page that a script may not read: a normal request
 * fails, as it does without a network, but one that does not ask to read the answer succeeds.
 */
export async function serverUnwell(): Promise<boolean> {
  const signal = () => AbortSignal.timeout?.(10_000);
  try {
    return !(await fetch(`${ROOMS_URL}/health`, { cache: "no-store", signal: signal() })).ok;
  } catch {
    return fetch(`${ROOMS_URL}/health`, { mode: "no-cors", cache: "no-store", signal: signal() }).then(() => true, () => false);
  }
}

export type OpenFailure = "offline" | "limited" | "unwell";

/** Opens a room and keeps its first seat for this device. */
export async function openRoom(request: Omit<OpenRequest, "token">): Promise<{ code: string } | { failed: OpenFailure }> {
  const token = newToken();
  try {
    const response = await fetch(`${ROOMS_URL}/rooms`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...request, token }), signal: AbortSignal.timeout?.(15_000) });
    const body = (await response.json()) as { code?: string; error?: Refusal };
    if (!response.ok || !body.code) return { failed: body.error === "limit" ? "limited" : "unwell" };
    saveToken(body.code, token, request.kind);
    return { code: body.code };
  } catch {
    return { failed: (await serverUnwell()) ? "unwell" : "offline" };
  }
}
