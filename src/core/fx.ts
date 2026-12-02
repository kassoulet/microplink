/** Stereo effects used by the song mixer. All work in place or return new buffers; all deterministic. */
import { onePole, rng, TAU } from "./dsp.ts";
import type { Lofi } from "./types.ts";

/** Freeverb: 8 damped combs + 4 allpasses per channel, right channel offset for width. Wet only. */
export function reverb(inp: Float32Array, sr: number, size = 0.6, damp = 0.5): [Float32Array, Float32Array] {
  const k = sr / 44100,
    fb = 0.7 + Math.min(Math.max(size, 0), 1) * 0.28,
    d = Math.min(Math.max(damp, 0), 1) * 0.6 + 0.1,
    outs: Float32Array[] = [];
  for (const spread of [0, 23]) {
    const wet = new Float32Array(inp.length);
    for (const len of [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]) {
      const L = Math.round((len + spread) * k),
        buf = new Float32Array(L);
      let j = 0,
        lp = 0;
      for (let i = 0; i < inp.length; i++) {
        const y = buf[j];
        lp += (1 - d) * (y - lp);
        buf[j] = inp[i] * 0.015 + lp * fb;
        wet[i] += y;
        j = ++j == L ? 0 : j;
      }
    }
    for (const len of [556, 441, 341, 225]) {
      const L = Math.round((len + spread) * k),
        buf = new Float32Array(L);
      let j = 0;
      for (let i = 0; i < inp.length; i++) {
        const y = buf[j],
          v = wet[i];
        buf[j] = v + y * 0.5;
        wet[i] = y - v;
        j = ++j == L ? 0 : j;
      }
    }
    outs.push(wet);
  }
  return [outs[0], outs[1]];
}

/** Ping-pong delay, wet only. Feedback goes through a low-pass so repeats darken. */
export function pingPong(inp: Float32Array, sr: number, time: number, fb: number, tone = 3000): [Float32Array, Float32Array] {
  const D = Math.max(1, Math.round(time * sr)),
    L = new Float32Array(inp.length),
    R = new Float32Array(inp.length),
    lpL = onePole(sr, tone),
    lpR = onePole(sr, tone),
    f = Math.min(Math.max(fb, 0), 0.95);
  for (let i = 0; i < inp.length; i++) {
    const l = i >= D ? L[i - D] : 0,
      r = i >= D ? R[i - D] : 0;
    // The input enters on the left; each repeat crosses to the other side.
    L[i] = lpL(inp[i] + r * f);
    R[i] = lpR(l);
  }
  return [L, R];
}

/** Read a buffer at a fractional position (linear interpolation). */
const tap = (b: Float32Array, pos: number) => {
  if (pos < 0) return 0;
  const i = pos | 0,
    fr = pos - i;
  return i + 1 < b.length ? b[i] * (1 - fr) + b[i + 1] * fr : 0;
};

/** Stereo chorus from a mono source: two modulated delays in quadrature. Returns [L, R]. */
export function chorus(x: Float32Array, sr: number, rate = 0.8, depthMs = 4, mix = 0.5): [Float32Array, Float32Array] {
  const L = new Float32Array(x.length),
    R = new Float32Array(x.length),
    base = 0.012 * sr,
    depth = (depthMs / 1000) * sr;
  for (let i = 0; i < x.length; i++) {
    const ph = (TAU * rate * i) / sr,
      a = tap(x, i - base - depth * (0.5 + 0.5 * Math.sin(ph))),
      b = tap(x, i - base - depth * (0.5 + 0.5 * Math.cos(ph)));
    L[i] = x[i] * (1 - mix * 0.5) + a * mix;
    R[i] = x[i] * (1 - mix * 0.5) + b * mix;
  }
  return [L, R];
}

/**
 * Tape/vinyl colour on a stereo pair (wow and flutter return new arrays).
 * `period` (s): for loops, wow and flutter snap to whole cycles of it and the read wraps, so the seam is clean.
 */
export function lofi(L: Float32Array, R: Float32Array, sr: number, o: Lofi, seed = 0, period = 0): [Float32Array, Float32Array] {
  const snap = (f: number) => (period ? Math.max(1, Math.round(f * period)) / period : f),
    r = rng(seed * 31 + 5);
  if (o.wow || o.flutter) {
    const w = ((o.wow || 0) / 1200) * Math.LN2,
      fl = ((o.flutter || 0) / 1200) * Math.LN2,
      n = L.length,
      nL = new Float32Array(n),
      nR = new Float32Array(n),
      wf = snap(0.55),
      ff = snap(6.3);
    for (let i = 0; i < n; i++) {
      // A pitch wobble depth*sin(2 pi f t) integrates into a read delay of depth/(2 pi f) * (1 - cos).
      const t = i / sr,
        d = sr * ((w * (1 - Math.cos(TAU * wf * t))) / (TAU * wf) + (fl * (1 - Math.cos(TAU * ff * t))) / (TAU * ff)),
        pos = period ? (((i - d) % n) + n) % n : i - d;
      nL[i] = tap(L, pos);
      nR[i] = tap(R, pos);
    }
    L = nL;
    R = nR;
  }
  if (o.rate || o.bits) {
    const hold = o.rate ? sr / o.rate : 1,
      q = o.bits ? 2 ** (o.bits - 1) : 0;
    let c = 0,
      vl = 0,
      vr = 0;
    for (let i = 0; i < L.length; i++) {
      if (++c >= hold || !i) (c -= hold > 1 ? hold : c), (vl = L[i]), (vr = R[i]);
      L[i] = q ? Math.round(vl * q) / q : vl;
      R[i] = q ? Math.round(vr * q) / q : vr;
    }
  }
  if (o.tone) {
    // Two cascaded one-poles (12 dB/oct), inlined for speed.
    const c = 1 - Math.exp((-TAU * o.tone) / sr);
    let a1 = 0,
      a2 = 0,
      b1 = 0,
      b2 = 0;
    for (let i = 0; i < L.length; i++) {
      a1 += c * (L[i] - a1);
      a2 += c * (a1 - a2);
      b1 += c * (R[i] - b1);
      b2 += c * (b1 - b2);
      L[i] = a2;
      R[i] = b2;
    }
  }
  if (o.hiss || o.crackle) {
    const ch = 1 - Math.exp((-TAU * 6000) / sr),
      cc = 1 - Math.exp((-TAU * 2500) / sr),
      hiss = (o.hiss || 0) * 0.08,
      rate = ((o.crackle || 0) * 12) / sr;
    let hl = 0,
      hr = 0,
      cp = 0,
      pop = 0;
    for (let i = 0; i < L.length; i++) {
      // Crackle: sparse random clicks, low-passed so they sound like dust, not digital ticks.
      if (rate && r() < rate) pop = (r() * 2 - 1) * (0.05 + 0.25 * r() ** 4) * (o.crackle || 0);
      cp += cc * (pop - cp);
      pop *= 0.6;
      hl += ch * (r() * 2 - 1 - hl);
      hr += ch * (r() * 2 - 1 - hr);
      L[i] += hl * hiss + cp;
      R[i] += hr * hiss + cp * 0.8;
    }
  }
  return [L, R];
}

/** Look-ahead peak limiter on a stereo pair (linked), in place. Ceiling as linear gain. */
export function limit(L: Float32Array, R: Float32Array, sr: number, ceiling = 0.89) {
  const n = L.length,
    g = new Float32Array(n),
    A = sr * 0.002,
    Rl = sr * 0.08;
  for (let i = n; i--; ) g[i] = Math.min(ceiling / Math.max(Math.abs(L[i]), Math.abs(R[i]), 1e-9), 1, i + 1 < n ? g[i + 1] + 1 / A : 1);
  for (let i = 0; i < n; i++) {
    g[i] = Math.min(g[i], i ? g[i - 1] + 1 / Rl : 1);
    L[i] *= g[i];
    R[i] *= g[i];
  }
}
