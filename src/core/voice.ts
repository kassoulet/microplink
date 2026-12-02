/**
 * Renders one voice of a Patch: a note (or a legato run of notes) to mono samples. Pure and deterministic.
 *
 * Pitch, envelopes, LFO and filter cutoffs run at control rate (every CR samples; the amp envelope is
 * interpolated), oscillators and filters run per sample in small block functions that V8 optimises well.
 */
import { blep, envAt, envLen, rng, sin1, Svf, TAU } from "./dsp.ts";
import type { Env, Filter, Lfo, Osc, Patch } from "./types.ts";

// Inharmonic ratios of the six square oscillators in a TR-808 cymbal.
const METAL = [1, 1.483, 1.8, 2.546, 2.63, 3.897];
const AMP: Env = { a: 0.003, d: 0.1, s: 1, r: 0.08 };
/** Control rate in samples. */
const CR = 32;

/** A pitch segment of a voice: from time `t` (voice-relative), play `midi` at velocity `vel`. */
export interface Segment {
  t: number;
  midi: number;
  vel: number;
}

/** LFO value at voice time `t`; `rate` in Hz, `t0` the voice's start on the song clock (synced LFOs only). */
const lfoAt = (l: Lfo, t: number, rate: number, t0: number, sh: () => number, st: { k: number; v: number }) => {
  const ph = (t0 + t) * rate,
    p = ph - Math.floor(ph),
    fade = l.delay ? Math.min(t / l.delay, 1) : 1;
  let v: number;
  switch (l.wave) {
    case "triangle":
      v = 1 - 4 * Math.abs(p - 0.5);
      break;
    case "square":
      v = p < 0.5 ? 1 : -1;
      break;
    case "saw":
      v = 1 - 2 * p;
      break;
    case "sh": {
      const k = Math.floor(ph);
      if (k != st.k) (st.k = k), (st.v = sh() * 2 - 1);
      v = st.v;
      break;
    }
    default:
      v = sin1(p);
  }
  return v * fade;
};

/** A one-shot plays its envelopes to the end: the gate is the attack + decay of the longest one. */
const oneShotGate = (p: Patch) => {
  let g = 0;
  for (const e of [p.amp || AMP, ...p.osc.map((o) => o.env).filter(Boolean)] as Env[])
    g = Math.max(g, Math.max(e.a ?? 0.002, 0.0005) + Math.max(e.d ?? 0.1, 0.001));
  return g;
};

/** Voice length in seconds for a gate: the amp release (or a one-shot's full decay) plus oscillator offsets. */
export function voiceLength(p: Patch, gate: number): number {
  const amp = p.amp || AMP,
    g = p.oneShot ? oneShotGate(p) : gate,
    el = envLen(amp);
  let len = el <= g ? el : g + Math.max(amp.r ?? 0.05, 0.002);
  for (const o of p.osc) if (o.at) len = Math.max(len, o.at + (o.env ? Math.min(envLen(o.env), len) : len));
  return len;
}

interface OscState {
  o: Osc;
  wave: string;
  phases: Float64Array;
  offs: Float64Array;
  mod: number;
  ring: number;
  master: number;
  held: number;
  b: Float64Array;
  ks?: Float32Array;
  modes: number[];
  mph: Float64Array;
  mAmp: Float64Array;
  harm: number[];
  hnorm: number;
  filt?: Svf;
  fenv?: Env;
  envAtGate: number;
  gain: number;
  start: number;
  noise: () => number;
}

// ---- Block generators: add `n` samples of one oscillator voice into b[i0..i1), scaled by a ramp. Return the new phase.

function genSaw(b: Float64Array, i0: number, i1: number, ph: number, dt: number, e: number, de: number) {
  for (let i = i0; i < i1; i++, e += de) {
    let x = 2 * ph - 1;
    if (ph < dt) {
      const u = ph / dt;
      x -= u + u - u * u - 1;
    } else if (ph > 1 - dt) {
      const u = (ph - 1) / dt;
      x -= u * u + u + u + 1;
    }
    b[i] += x * e;
    if ((ph += dt) >= 1) ph -= 1;
  }
  return ph;
}

function genSquare(b: Float64Array, i0: number, i1: number, ph: number, dt: number, e: number, de: number, duty: number) {
  for (let i = i0; i < i1; i++, e += de) {
    const q = ph + 1 - duty;
    b[i] += ((ph < duty ? 1 : -1) + blep(ph, dt) - blep(q >= 1 ? q - 1 : q, dt)) * e;
    if ((ph += dt) >= 1) ph -= 1;
  }
  return ph;
}

function genSine(b: Float64Array, i0: number, i1: number, ph: number, dt: number, e: number, de: number) {
  for (let i = i0; i < i1; i++, e += de) {
    b[i] += sin1(ph) * e;
    if ((ph += dt) >= 1) ph -= 1;
  }
  return ph;
}

function genTri(b: Float64Array, i0: number, i1: number, ph: number, dt: number, e: number, de: number) {
  for (let i = i0; i < i1; i++, e += de) {
    b[i] += (ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph) * e;
    if ((ph += dt) >= 1) ph -= 1;
  }
  return ph;
}

/** Two-operator FM (sine carrier, sine modulator): the EP, bell and FM bass sound. */
function genFm(s: OscState, b: Float64Array, i0: number, i1: number, ph: number, dt: number, e: number, de: number, idx: number, mdt: number, first: boolean) {
  let mod = s.mod;
  const k = idx / TAU;
  for (let i = i0; i < i1; i++, e += de) {
    let pm = ph + k * sin1(mod);
    pm -= Math.floor(pm);
    b[i] += sin1(pm) * e;
    if ((mod += mdt) >= 1) mod -= Math.floor(mod);
    if ((ph += dt) >= 1) ph -= 1;
  }
  if (first) s.mod = mod;
  return ph;
}

function genNoise(b: Float64Array, i0: number, i1: number, e: number, de: number, noise: () => number) {
  for (let i = i0; i < i1; i++, e += de) b[i] += (noise() * 2 - 1) * e;
}

/** Everything else (FM, ring, sync, and the special waves): one general per-sample loop. */
function genAny(
  s: OscState,
  b: Float64Array,
  i0: number,
  i1: number,
  ph: number,
  dt: number,
  e: number,
  de: number,
  first: boolean,
  fmIdx: number,
  duty: number,
  sr: number,
  pos: number,
) {
  const o = s.o,
    wave = s.wave,
    mdt = dt * (o.fm ? o.fm[0] : 0),
    sync = o.sync || 0,
    ring = o.ring || 0,
    noise = s.noise;
  for (let i = i0; i < i1; i++, e += de) {
    let pm = ph;
    if (fmIdx) {
      pm += (fmIdx * sin1(s.mod)) / TAU;
      pm -= Math.floor(pm);
      if (first) s.mod = (s.mod + mdt) % 1;
    }
    let x: number;
    switch (wave) {
      case "triangle":
        x = pm < 0.5 ? 4 * pm - 1 : 3 - 4 * pm;
        break;
      case "nes": {
        const tri = pm < 0.5 ? 4 * pm - 1 : 3 - 4 * pm;
        x = (Math.floor(((tri + 1) / 2) * 15.999) / 15) * 2 - 1;
        break;
      }
      case "saw":
        x = 2 * pm - 1 - (sync ? 0 : blep(pm, dt));
        break;
      case "square":
        x = (pm < duty ? 1 : -1) + (sync ? 0 : blep(pm, dt) - blep((pm + 1 - duty) % 1, dt));
        break;
      case "organ": {
        const h = s.harm,
          f = dt * sr;
        x = 0;
        for (let k = 0; k < h.length; k++) if (h[k] && f * (k + 1) < sr * 0.45) x += h[k] * sin1((pm * (k + 1)) % 1);
        x /= s.hnorm;
        break;
      }
      case "pink": {
        const w = noise() * 2 - 1,
          bb = s.b;
        bb[0] = 0.99765 * bb[0] + w * 0.099046;
        bb[1] = 0.963 * bb[1] + w * 0.2965164;
        bb[2] = 0.57 * bb[2] + w * 1.0526913;
        x = (bb[0] + bb[1] + bb[2] + w * 0.1848) * 0.25;
        break;
      }
      case "brown":
        s.b[3] = (s.b[3] + 0.02 * (noise() * 2 - 1)) / 1.02;
        x = s.b[3] * 3.5;
        break;
      case "crunch":
        if (ph + dt >= 1 || pos + i == 0) s.held = noise() * 2 - 1;
        x = s.held;
        break;
      case "metal":
        x = 0;
        for (let k = 0; k < 6; k++) {
          let pk = pm * METAL[k] + k * 0.137;
          pk -= Math.floor(pk);
          const dk = dt * METAL[k],
            q = pk + 0.5;
          x += (pk < 0.5 ? 1 : -1) + blep(pk, dk) - blep(q >= 1 ? q - 1 : q, dk);
        }
        x /= 6;
        break;
      case "modal":
        x = 0;
        for (let k = 0; k < s.modes.length; k++) {
          let q = s.mph[k] + dt * s.modes[k];
          if (q >= 1) q -= Math.floor(q);
          s.mph[k] = q;
          x += sin1(q) * s.mAmp[k];
        }
        break;
      case "pluck": {
        // Karplus-Strong: a noise burst through a delay line one period long, with a two-tap loop filter
        // (unity gain, so `damp` alone sets the ring time). The filter's delay is compensated so it stays in tune.
        const ks = s.ks!,
          ii = pos + i,
          bl = o.blend ?? 0.5,
          k = ii - (1 / dt - (1 - bl)),
          jj = k | 0,
          fr = k - jj;
        x =
          jj < 1
            ? noise() * 2 - 1
            : (o.damp ?? 0.996) * (bl * (ks[jj] * (1 - fr) + ks[jj + 1] * fr) + (1 - bl) * (ks[jj - 1] * (1 - fr) + ks[jj] * fr));
        ks[ii] = x;
        break;
      }
      default:
        x = sin1(pm);
    }
    if (ring) {
      x *= sin1(s.ring);
      if (first) s.ring = (s.ring + dt * ring) % 1;
    }
    b[i] += x * e;
    ph += dt * (sync || 1);
    if (sync) {
      s.master += dt;
      if (s.master >= 1) (s.master -= 1), (ph = 0);
    }
    ph -= Math.floor(ph);
  }
  return ph;
}

function shape(b: Float64Array, i0: number, i1: number, drive: number) {
  const n = Math.tanh(drive);
  for (let i = i0; i < i1; i++) b[i] = Math.tanh(b[i] * drive) / n;
}

/**
 * Render a voice. `segs` must start at t = 0; later segments glide (mono legato).
 * `gate` is when the key is released, voice-relative. Returns the samples (length from voiceLength).
 */
export function renderVoice(
  p: Patch,
  segs: Segment[],
  gate: number,
  sr: number,
  seed: number,
  /** Song tempo and the voice's start time, for tempo-synced LFOs. */
  clock: { bpm: number; t0: number } = { bpm: 120, t0: 0 },
): Float32Array {
  const amp = p.amp || AMP,
    G = p.oneShot ? oneShotGate(p) : gate,
    n = Math.max(1, Math.ceil(voiceLength(p, gate) * sr)),
    out = new Float32Array(n),
    blk = new Float64Array(CR),
    ob = new Float64Array(CR),
    r = rng(seed * 7919 + 13),
    drift = p.drift ? ((r() * 2 - 1) * p.drift) / 100 : 0,
    // Glide covers ~95 % of the interval in `glide` seconds.
    glideDec = p.glide ? Math.exp((-3 * CR) / (p.glide * sr)) : 0,
    lfo = p.lfo,
    lst = { k: -1, v: 0 },
    lfoRate = p.lfo?.sync ? clock.bpm / 60 / p.lfo.sync : (p.lfo?.rate ?? 5),
    lfoT0 = p.lfo?.sync ? clock.t0 : 0,
    velAmp = p.velAmp ?? 0.7,
    F = p.filter,
    F2 = p.filter2,
    f1 = F && new Svf(sr, F.q, F.type),
    f2 = F2 && new Svf(sr, F2.q, F2.type),
    fenv = (f?: Filter): Env | undefined => (f?.env ? { a: f.a, d: f.d, s: f.s ?? 0, r: amp.r, curve: 2 } : undefined),
    fe1 = fenv(F),
    fe2 = fenv(F2),
    ampAtGate = envAt(amp, G, Infinity),
    pd = p.drive ? 1 + p.drive : 0;

  const oscs: OscState[] = p.osc.map((o, oi) => {
    const wave = o.wave || "saw",
      // Unison only makes sense for tonal waves; a plucked string keeps one delay line.
      v = ["pluck", "modal", "noise", "pink", "brown", "crunch"].includes(wave) ? 1 : Math.max(1, Math.min(9, o.voices || 1)),
      offs = new Float64Array(v),
      phases = new Float64Array(v);
    for (let j = 0; j < v; j++) {
      // Spread in cents -> frequency ratio.
      offs[j] = v > 1 ? 2 ** (((j / (v - 1) - 0.5) * (o.detune ?? 15)) / 1200) : 1;
      phases[j] = v > 1 || wave == "saw" || wave == "square" ? r() : 0;
    }
    const modes = o.modes || [1, 2.756, 5.404, 8.933],
      harm = o.harmonics || [1, 0.5, 0.3, 0.2];
    return {
      o,
      wave,
      phases,
      offs,
      mod: 0,
      ring: 0,
      master: 0,
      held: 0,
      b: new Float64Array(4),
      ks: wave == "pluck" ? new Float32Array(n + 2) : undefined,
      modes,
      mph: new Float64Array(modes.length).map(() => r()),
      mAmp: new Float64Array(modes.length),
      harm,
      hnorm: harm.reduce((a, b) => a + b, 0) || 1,
      filt: o.filter && new Svf(sr, o.filter.q, o.filter.type),
      fenv: fenv(o.filter),
      envAtGate: o.env ? envAt(o.env, G - (o.at || 0), Infinity) : 1,
      gain: (o.gain ?? 1) / Math.sqrt(v),
      start: Math.round((o.at || 0) * sr),
      noise: rng(seed * 1009 + oi * 131 + 7),
    };
  });

  let si = 0,
    m = segs[0].midi,
    vel = segs[0].vel,
    velT = vel,
    eAmp = 0;
  const cutoff = (f: Filter, fe: Env | undefined, t: number, midi: number, lv: number, v: number) =>
    f.freq * 2 ** ((fe ? f.env! * envAt(fe, t, G) : 0) + (f.kt ? (f.kt * (midi - 60)) / 12 : 0) + (f.lfo ? f.lfo * lv : 0) + (f.vel ? f.vel * v : 0));

  for (let b0 = 0; b0 < n; b0 += CR) {
    const bn = Math.min(CR, n - b0),
      t = b0 / sr;
    while (si + 1 < segs.length && t >= segs[si + 1].t) velT = segs[++si].vel;
    const target = segs[si].midi;
    m = target + (m - target) * glideDec;
    vel += (velT - vel) * 0.3;
    const lv = lfo ? lfoAt(lfo, t, lfoRate, lfoT0, r, lst) : 0,
      baseMidi = m + drift + (lfo?.pitch ? lfo.pitch * lv : 0);
    blk.fill(0, 0, bn);

    for (const s of oscs) {
      if (b0 + bn <= s.start) continue;
      const o = s.o,
        i0 = Math.max(0, s.start - b0),
        tl = Math.max(0, (b0 + i0 - s.start) / sr),
        tl1 = tl + (bn - i0) / sr,
        og = G - (o.at || 0),
        oe0 = (o.env ? envAt(o.env, tl, og, s.envAtGate) : 1) * s.gain,
        oe1 = (o.env ? envAt(o.env, tl1, og, s.envAtGate) : 1) * s.gain;
      if (oe0 <= 0 && oe1 <= 0 && tl > 0.001) continue;
      const tune = (o.semi || 0) + (o.cents || 0) / 100 + (o.drop ? o.drop[0] * Math.exp(-tl / Math.max(o.drop[1], 1e-4)) : 0),
        midi = baseMidi + tune,
        // A fixed oscillator ignores the note but still follows its own tuning and pitch drop.
        f = o.fixed ? o.fixed * 2 ** (tune / 12) : 440 * 2 ** ((midi - 69) / 12),
        wave = s.wave,
        fmIdx = o.fm ? o.fm[1] * (o.fm[2] ? Math.exp(-tl / o.fm[2]) : 1) : 0,
        de = (oe1 - oe0) / (bn - i0 || 1),
        simple = !fmIdx && !o.ring && !o.sync;
      let duty = o.duty ?? 0.5;
      if (o.pwm) duty += o.pwm[1] * Math.sin(TAU * o.pwm[0] * t);
      if (lfo?.pwm) duty += lfo.pwm * lv;
      duty = Math.min(Math.max(duty, 0.02), 0.98);
      if (wave == "modal") {
        const T = o.ring_t ?? 1;
        for (let k = 0; k < s.modes.length; k++) {
          const r = s.modes[k];
          s.mAmp[k] = f * r < sr * 0.45 ? Math.exp(-tl / (T / r ** 0.7)) / (k + 1) : 0;
        }
      }
      ob.fill(0, 0, bn);
      for (let j = 0; j < s.phases.length; j++) {
        const dt = Math.min((f * s.offs[j]) / sr, 0.49),
          ph = s.phases[j];
        s.phases[j] =
          simple && wave == "saw"
            ? genSaw(ob, i0, bn, ph, dt, oe0, de)
            : simple && wave == "square"
              ? genSquare(ob, i0, bn, ph, dt, oe0, de, duty)
              : simple && wave == "sine"
                ? genSine(ob, i0, bn, ph, dt, oe0, de)
                : simple && wave == "triangle"
                  ? genTri(ob, i0, bn, ph, dt, oe0, de)
                  : fmIdx && wave == "sine" && !o.ring && !o.sync
                    ? genFm(s, ob, i0, bn, ph, dt, oe0, de, fmIdx, dt * o.fm![0], j == 0)
                    : wave == "noise" && !o.ring
                    ? (genNoise(ob, i0, bn, oe0, de, s.noise), 0)
                    : genAny(s, ob, i0, bn, ph, dt, oe0, de, j == 0, fmIdx, duty, sr, b0 - s.start);
      }
      // Per-oscillator drive and filter, then into the voice mix.
      if (o.drive) shape(ob, i0, bn, 1 + o.drive);
      if (s.filt) s.filt.run(ob, i0, bn, cutoff(o.filter!, s.fenv, tl, midi, lv, vel));
      for (let i = i0; i < bn; i++) blk[i] += ob[i];
    }

    // Patch filters at this block's cutoff, amp envelope interpolated across the block.
    if (f1) f1.run(blk, 0, bn, cutoff(F!, fe1, t, m, lv, vel));
    if (f2) f2.run(blk, 0, bn, cutoff(F2!, fe2, t, m, lv, 0));
    const e1 = envAt(amp, (b0 + bn) / sr, G, ampAtGate) * (lfo?.amp ? 1 - lfo.amp * (0.5 + 0.5 * lv) : 1) * (1 - velAmp * (1 - vel)),
      es = (e1 - eAmp) / bn;
    for (let i = 0; i < bn; i++) blk[i] *= eAmp += es;
    eAmp = e1;
    if (pd) shape(blk, 0, bn, pd);
    for (let i = 0; i < bn; i++) out[b0 + i] = blk[i];
  }
  if (p.bits) {
    const q = 2 ** (p.bits - 1);
    for (let i = 0; i < n; i++) out[i] = Math.round(out[i] * q) / q;
  }
  const g = p.gain ?? 1,
    // 2 ms fade-out at the very end so a cut tail never clicks.
    fade = Math.min(n, Math.round(sr * 0.002));
  for (let i = 0; i < n; i++) out[i] *= g * (i >= n - fade ? (n - 1 - i) / fade : 1);
  return out;
}
