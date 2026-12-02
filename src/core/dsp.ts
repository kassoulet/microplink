/** Small DSP building blocks shared by the voice renderer and the mixer. */
import type { Env, Filter } from "./types.ts";

export const TAU = Math.PI * 2;

/** Deterministic PRNG (mulberry32). Floats in [0, 1). */
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** PolyBLEP residual for band-limited hard edges. */
export const blep = (t: number, dt: number) =>
  t < dt ? ((t /= dt), t + t - t * t - 1) : t > 1 - dt ? ((t = (t - 1) / dt), t * t + t + t + 1) : 0;

const MODES = { lp: 0, bp: 1, hp: 2, notch: 3 } as const;

/**
 * Zero-delay-feedback state-variable filter (Simper/Cytomic). `run` filters a block in place at one
 * cutoff (the voice updates cutoffs at control rate), which keeps the inner loop tight.
 */
export class Svf {
  s1 = 0;
  s2 = 0;
  k: number;
  mode: number;
  constructor(
    public sr: number,
    q = 0.707,
    type: Filter["type"] = "lp",
  ) {
    this.k = 1 / Math.max(q, 0.05);
    this.mode = MODES[type || "lp"];
  }
  run(b: Float64Array, i0: number, i1: number, fc: number) {
    const k = this.k,
      mode = this.mode,
      g = Math.tan((Math.PI * Math.min(Math.max(fc, 15), this.sr * 0.45)) / this.sr),
      a1 = 1 / (1 + g * (g + k)),
      a2 = g * a1,
      a3 = g * a2;
    let s1 = this.s1,
      s2 = this.s2;
    for (let i = i0; i < i1; i++) {
      const x = b[i],
        v3 = x - s2,
        v1 = a1 * s1 + a2 * v3,
        v2 = s2 + a2 * s1 + a3 * v3;
      s1 = 2 * v1 - s1;
      s2 = 2 * v2 - s2;
      b[i] = mode == 0 ? v2 : mode == 1 ? k * v1 : mode == 2 ? x - k * v1 - v2 : x - k * v1;
    }
    this.s1 = s1;
    this.s2 = s2;
  }
}

/** One-pole low-pass, coefficient from a cutoff. */
export const onePole = (sr: number, fc: number) => {
  const c = 1 - Math.exp((-TAU * fc) / sr);
  let y = 0;
  return (x: number) => (y += c * (x - y));
};

/**
 * ADSR value at time t for a gate of length `gate`. Decay and release take exactly `d` and `r`
 * seconds (so voices have a known end), bent by `curve` (1 linear, 3 natural, 6+ snappy).
 */
export const envAt = (e: Env, t: number, gate: number, levelAtGate?: number): number => {
  const a = Math.max(e.a ?? 0.002, 0.0005),
    d = Math.max(e.d ?? 0.1, 0.001),
    s = e.s ?? 1,
    r = Math.max(e.r ?? 0.05, 0.002),
    c = e.curve ?? 3;
  if (t >= gate) {
    const g = levelAtGate ?? envAt(e, gate, Infinity),
      u = (t - gate) / r;
    return u >= 1 ? 0 : g * (1 - u) ** c;
  }
  if (t < a) return t / a;
  const u = (t - a) / d;
  return u >= 1 ? s : s + (1 - s) * (1 - u) ** c;
};

/** Length of an envelope (attack + decay) when the sustain is 0, else Infinity. */
export const envLen = (e: Env) => ((e.s ?? 1) > 0 ? Infinity : Math.max(e.a ?? 0.002, 0.0005) + Math.max(e.d ?? 0.1, 0.001));

const NOTE: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

/** "C4" -> 60, "Eb3" -> 51, "F#2" -> 42, "c" -> octave `oct`, 64 -> 64. Returns NaN if not a note. */
export const midiOf = (n: string | number, oct = 4): number => {
  if (typeof n == "number") return n;
  if (/^-?\d+(\.\d+)?$/.test(n)) return +n;
  const m = /^([a-gA-G])([#sb]*)(-?\d)?$/.exec(n);
  if (!m) return NaN;
  let v = NOTE[m[1].toLowerCase()];
  for (const c of m[2]) v += c == "b" ? -1 : 1;
  return v + 12 * ((m[3] !== undefined ? +m[3] : oct) + 1);
};

export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Chord qualities as semitone stacks. */
export const CHORDS: Record<string, number[]> = {
  "": [0, 4, 7],
  maj: [0, 4, 7],
  M: [0, 4, 7],
  m: [0, 3, 7],
  min: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  "5": [0, 7, 12],
  "6": [0, 4, 7, 9],
  m6: [0, 3, 7, 9],
  "7": [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  M7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  m7b5: [0, 3, 6, 10],
  dim7: [0, 3, 6, 9],
  mmaj7: [0, 3, 7, 11],
  "9": [0, 4, 7, 10, 14],
  maj9: [0, 4, 7, 11, 14],
  m9: [0, 3, 7, 10, 14],
  add9: [0, 4, 7, 14],
  madd9: [0, 3, 7, 14],
  "11": [0, 7, 10, 14, 17],
  m11: [0, 3, 7, 10, 14, 17],
  "13": [0, 4, 10, 14, 21],
  "7sus4": [0, 5, 7, 10],
};

/** "A3:m7" -> MIDI notes of the chord. Inversions with "/1", "/2": "C4:maj7/1". */
export const chordOf = (tok: string, oct = 4): number[] => {
  const [root, rest = ""] = tok.split(":"),
    [q, inv = "0"] = rest.split("/"),
    r = midiOf(root, oct),
    iv = CHORDS[q];
  if (Number.isNaN(r) || !iv) return [];
  const notes = iv.map((i) => r + i);
  for (let i = 0; i < +inv && i < notes.length; i++) notes.push(notes.shift()! + 12);
  return notes;
};

// 4096-point sine table: sin1(p) = sin(2 pi p) for p in [0, 1), about 1e-7 error with interpolation.
const SN = 4096,
  SIN = new Float64Array(SN + 1).map((_, i) => Math.sin((TAU * i) / SN));
export const sin1 = (p: number) => {
  const x = p * SN,
    i = x | 0;
  return SIN[i] + (SIN[i + 1] - SIN[i]) * (x - i);
};
