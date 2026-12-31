import { spawn, type ChildProcess } from "node:child_process";
import { rmSync } from "node:fs";

const running = new Set<number>();
// A failed check ends the tests at once; a server left behind would answer the next run with old state.
process.on("exit", () => {
  for (const pid of running) process.kill(-pid, "SIGTERM");
});

/** Runs the real server on this machine through `wrangler dev`, with its own storage. */
export async function startServer(port: number, state: string, vars: Record<string, string> = {}): Promise<{ url: string; stop: () => Promise<void> }> {
  const url = `http://localhost:${port}`;
  if (await fetch(url).then(() => true, () => false)) throw new Error(`Port ${port} is already in use`);
  const child: ChildProcess = spawn(
    "npx",
    ["wrangler", "dev", "--port", String(port), "--inspector-port", String(port + 1000), "--persist-to", state, "--var", "DEV:1", ...Object.entries(vars).flatMap(([k, v]) => ["--var", `${k}:${v}`])],
    { detached: true, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" } },
  );
  const pid = child.pid!;
  running.add(pid);
  child.once("exit", () => running.delete(pid));
  let output = "";
  child.stdout?.on("data", (d) => (output += d));
  child.stderr?.on("data", (d) => (output += d));
  for (let i = 0; ; i++) {
    if (await fetch(url).then(() => true, () => false)) break;
    if (i > 150 || child.exitCode !== null) throw new Error(`Server did not start:\n${output}`);
    await new Promise((r) => setTimeout(r, 200));
  }
  return {
    url,
    stop: () =>
      new Promise((resolve) => {
        child.once("exit", () => void untilClosed(url).then(resolve));
        // The whole group: wrangler runs the server as a child of its own.
        process.kill(-pid, "SIGTERM");
      }),
  };
}

/** The port can stay in use for a moment after the process that started the server has gone. */
async function untilClosed(url: string): Promise<void> {
  for (let i = 0; i < 100 && (await fetch(url).then(() => true, () => false)); i++) await new Promise((r) => setTimeout(r, 100));
}

export const clearState = (state: string) => rmSync(state, { recursive: true, force: true });
