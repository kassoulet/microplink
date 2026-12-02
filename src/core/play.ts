/** Web Audio playback. Everything renders offline (deterministic), then plays as an AudioBuffer. Server-safe. */
import { midiOf } from "./dsp.ts";
import { renderNote, renderSongAsync, type Resolve } from "./song.ts";
import type { Patch, Song, Stereo } from "./types.ts";

let ctx: AudioContext | undefined,
  master: GainNode | undefined,
  level = 0.8;
const ok = () => typeof AudioContext != "undefined",
  live = new Set<Playing>();

/** A sound that is playing. */
export interface Playing {
  /** Stop with a fade (seconds). Default 0.02. */
  stop(fade?: number): void;
  /** The source node, e.g. to read `onended`. */
  node: AudioBufferSourceNode;
  /** Audio-clock time it started at. */
  startedAt: number;
}

/** The shared AudioContext, created on first use. */
export function context(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = level;
    master.connect(ctx.destination);
  }
  return ctx;
}

/** Master volume 0..1. */
export function volume(v?: number): number {
  if (v != null) level = Math.max(0, Number.isFinite(v) ? v : 0.8);
  if (master) master.gain.value = level;
  return level;
}

/** Resume audio on the first user gesture (browsers start audio suspended). Call once at startup. */
export function unlockAudio() {
  if (!ok() || typeof addEventListener == "undefined") return;
  const go = () => {
    const c = context();
    if (c.state != "running") c.resume();
    for (const e of EVENTS) removeEventListener(e, go, true);
  };
  for (const e of EVENTS) addEventListener(e, go, true);
}
const EVENTS = ["pointerdown", "keydown", "touchend"];

/** Stereo render or mono samples -> AudioBuffer. */
export function toBuffer(a: Stereo | Float32Array): AudioBuffer {
  const c = context();
  if (a instanceof Float32Array) {
    const b = c.createBuffer(1, Math.max(1, a.length), c.sampleRate);
    b.getChannelData(0).set(a);
    return b;
  }
  const b = c.createBuffer(2, Math.max(1, a.left.length), a.sampleRate);
  b.getChannelData(0).set(a.left);
  b.getChannelData(1).set(a.right);
  return b;
}

/** Play an AudioBuffer. */
export function playBuffer(buf: AudioBuffer, o: { when?: number; volume?: number; pan?: number; loop?: boolean } = {}): Playing | undefined {
  if (!ok()) return;
  const c = context();
  if (c.state != "running") c.resume();
  const src = c.createBufferSource(),
    g = c.createGain(),
    at = c.currentTime + Math.max(0, o.when || 0);
  src.buffer = buf;
  src.loop = !!o.loop;
  g.gain.value = o.volume ?? 1;
  let node: AudioNode = src.connect(g);
  if (o.pan) {
    const p = c.createStereoPanner();
    p.pan.value = o.pan;
    node = node.connect(p);
  }
  node.connect(master!);
  const h: Playing = {
    node: src,
    startedAt: at,
    stop(f = 0.02) {
      const t = c.currentTime;
      g.gain.setTargetAtTime(0, t, f / 5 + 1e-3);
      src.stop(t + f + 0.02);
      live.delete(h);
    },
  };
  src.onended = () => live.delete(h);
  live.add(h);
  src.start(at);
  return h;
}

const noteCache = new WeakMap<Patch, Map<string, AudioBuffer>>();

/** Play one note of a patch: playNote(acid, "C2", { dur: 0.25 }). Renders are cached per patch, note, length, velocity. */
export function playNote(
  p: Patch,
  note: string | number = p.note ?? "C4",
  o: { dur?: number; vel?: number; when?: number; volume?: number; pan?: number } = {},
): Playing | undefined {
  if (!ok()) return;
  const c = context(),
    midi = midiOf(note),
    dur = o.dur ?? 0.4,
    vel = o.vel ?? 0.8,
    key = `${midi}|${dur}|${vel}`,
    m = noteCache.get(p) || noteCache.set(p, new Map()).get(p)!;
  let b = m.get(key);
  if (!b) m.set(key, (b = toBuffer(renderNote(p, midi, dur, { sampleRate: c.sampleRate, vel }))));
  return playBuffer(b, o);
}

/**
 * Render a song to an AudioBuffer without blocking the page (time-sliced), e.g. at load time in a game.
 * `loop: true` renders a seamless loop (effect tails wrap to the start).
 */
export async function loadSong(song: Song, o: { loop?: boolean; resolve?: Resolve; onProgress?: (p: number) => void } = {}): Promise<AudioBuffer | undefined> {
  if (!ok()) return;
  const c = context(),
    s = await renderSongAsync(o.loop ? { ...song, loop: true } : song, { sampleRate: c.sampleRate, onProgress: o.onProgress }, o.resolve);
  return toBuffer(s);
}

/** Render (time-sliced) and play a song. `loop: true` repeats it seamlessly until stop(). */
export async function playSong(
  song: Song,
  o: { loop?: boolean; volume?: number; resolve?: Resolve; onProgress?: (p: number) => void } = {},
): Promise<Playing | undefined> {
  const b = await loadSong(song, o);
  return b && playBuffer(b, { loop: o.loop, volume: o.volume });
}

/** Stop everything that is playing. */
export function stopAll() {
  for (const h of live) h.stop();
}
