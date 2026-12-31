import { readStorage, writeStorage } from "@/lib/storage";

/** Sounds are made in the browser, so there is nothing to download and they work offline. */
/** One choice for all the board games. The name is from when only ಚೌಕಾಬಾರ had sound. */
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
export function click(ctx: AudioContext, at: number, pitch: number, volume: number, length: number): void {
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

export function tone(ctx: AudioContext, at: number, from: number, to: number, volume: number, length: number): void {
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

/** Runs `make` with the sound output, unless this phone has none or no touch has allowed it yet. */
export function withSound(make: (ctx: AudioContext, now: number) => void): void {
  if (context?.state === "running") make(context, context.currentTime);
}

/** One piece knocked off by another. */
export function hitSound(ctx: AudioContext, at: number): void {
  click(ctx, at, 500, 2, 0.12);
  tone(ctx, at, 240, 70, 0.4, 0.25);
}

export function winSound(ctx: AudioContext, at: number): void {
  tone(ctx, at, 523, 524, 0.18, 0.2);
  tone(ctx, at + 0.16, 784, 785, 0.18, 0.35);
}
