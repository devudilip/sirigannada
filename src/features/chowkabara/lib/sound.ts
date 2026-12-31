import { readStorage, writeStorage } from "@/lib/storage";
import type { Scene } from "./scenes";

/** Sounds are made in the browser, so there is nothing to download and they work offline. */
const KEY = "chowkabara-sound:1";
export const loadSoundOn = () => readStorage<boolean>(KEY, true) !== false;
export const saveSoundOn = (on: boolean) => writeStorage(KEY, on);

let context: AudioContext | null = null;

/** Phones allow sound only after a touch, so call this from a tap. */
export function wakeSound(): void {
  try {
    context ??= new AudioContext();
    if (context.state !== "running") void context.resume().catch(() => {});
  } catch {
    // No Web Audio: the game is simply silent.
  }
}

/** A short burst of noise through a narrow filter: one shell knocking on another, or on the floor. */
function click(ctx: AudioContext, at: number, pitch: number, volume: number, length: number): void {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 4;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = pitch;
  filter.Q.value = 5;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(at);
}

function tone(ctx: AudioContext, at: number, from: number, to: number, volume: number, length: number): void {
  const wave = ctx.createOscillator();
  wave.type = "triangle";
  wave.frequency.setValueAtTime(from, at);
  wave.frequency.exponentialRampToValueAtTime(to, at + length);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  wave.connect(gain).connect(ctx.destination);
  wave.start(at);
  wave.stop(at + length);
}

export function playScene({ kind }: Scene): void {
  const ctx = context;
  if (!ctx || ctx.state !== "running") return;
  const now = ctx.currentTime;
  if (kind === "toss") {
    // Shells rattling in the hands, then four landing one after another.
    for (let i = 0; i < 9; i++) click(ctx, now + i * 0.05 + Math.random() * 0.03, 2600 + Math.random() * 1800, 0.5, 0.035);
    [0.58, 0.66, 0.71, 0.8].forEach((at) => click(ctx, now + at, 1500 + Math.random() * 900, 1.4, 0.07));
  } else if (kind === "step") {
    click(ctx, now, 900, 0.7, 0.04);
  } else if (kind === "hit") {
    click(ctx, now, 500, 2, 0.12);
    tone(ctx, now, 240, 70, 0.4, 0.25);
  } else if (kind === "back") {
    tone(ctx, now, 520, 180, 0.15, 0.45);
  } else if (kind === "home") {
    tone(ctx, now, 523, 524, 0.18, 0.2);
    tone(ctx, now + 0.16, 784, 785, 0.18, 0.35);
  }
}
