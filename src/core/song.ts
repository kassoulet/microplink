/** Song rendering: patterns -> voices -> tracks -> sends -> master. Pure and deterministic. */
import { chorus, limit, lofi, pingPong, reverb } from "./fx.ts";
import { midiOf, rng } from "./dsp.ts";
import { parsePattern, VEL, type Step } from "./pattern.ts";
import { renderVoice, type Segment } from "./voice.ts";
import type { NoteEvent, Patch, RenderOptions, Song, Stereo, Track } from "./types.ts";

/** Turns a preset name into a Patch. The full package passes the preset library; core users pass their own. */
export type Resolve = (name: string) => Patch;

const noResolve: Resolve = (n) => {
  throw new Error(
    n.startsWith("@")
      ? `plinksynth: "${n}" is a kit role: import from "plinksynth" (not "plinksynth/core") and set the song's kit`
      : `plinksynth: no patch called "${n}" (import from "plinksynth" for presets, or pass a Patch object)`,
  );
};

/** Render a single note of a patch: renderNote(bass, "C2", 0.5). */
export function renderNote(p: Patch, note: string | number = p.note ?? "C4", dur = 0.5, opts: RenderOptions & { vel?: number } = {}): Float32Array {
  const sr = opts.sampleRate || 44100,
    midi = midiOf(note);
  if (Number.isNaN(midi)) throw new Error(`plinksynth: "${note}" is not a note`);
  return renderVoice(p, [{ t: 0, midi, vel: opts.vel ?? VEL.normal }], dur, sr, opts.seed || 0);
}

/** Group note events into voices: poly notes are one voice each; on mono patches `slide` notes join the next. */
export function voices(p: Patch, events: NoteEvent[]): { t: number; segs: Segment[]; gate: number }[] {
  const out: { t: number; segs: Segment[]; gate: number }[] = [],
    sorted = [...events].sort((a, b) => a.t - b.t);
  let cur: (typeof out)[number] | undefined,
    sliding = false;
  for (const e of sorted) {
    const vel = e.vel ?? VEL.normal;
    if (p.mono && cur && sliding) {
      cur.segs.push({ t: e.t - cur.t, midi: e.midi, vel });
      cur.gate = e.t - cur.t + e.dur;
    } else {
      cur = { t: e.t, segs: [{ t: 0, midi: e.midi, vel }], gate: e.dur };
      out.push(cur);
    }
    sliding = !!e.slide;
  }
  return out;
}

/** Note events of one track, in seconds. */
export function trackEvents(song: Song, tr: Track, patch: Patch, totalSec: number, seed = 0): NoteEvent[] {
  const bpm = song.bpm || 120,
    div = tr.div || song.div || 4,
    stepSec = 60 / bpm / div,
    swing = song.swing || 0,
    oct = tr.octave ?? 4,
    base = midiOf(patch.note ?? "C4"),
    transpose = (tr.transpose || 0) + (song.transpose || 0),
    pats = (Array.isArray(tr.notes) ? tr.notes : [tr.notes]).map((s) => parsePattern(s, base, oct)),
    steps: Step[] = pats.flat(),
    gate = tr.gate ?? 0.9,
    r = rng(seed * 97 + 3),
    [hT, hV] = tr.human || [0, 0],
    start = (tr.start || 0) * (song.bar || (song.div || 4) * 4) * (60 / bpm / (song.div || 4)),
    ev: NoteEvent[] = [];
  if (!steps.length) return ev;
  const count = Math.ceil((totalSec - start) / stepSec);
  // Swing is on the song's grid: a note landing on an odd song step is pushed late by `swing` of a step.
  const songStep = 60 / bpm / (song.div || 4),
    at = (k: number) => {
      const t = k * stepSec,
        q = t / songStep,
        on = Math.abs(q - Math.round(q)) < 1e-6 && Math.round(q) % 2 == 1;
      return start + t + (on ? swing * songStep : 0);
    };
  for (let k = 0; k < count; k++) {
    const s = steps[k % steps.length];
    if (!s.notes.length) continue;
    let holds = 0;
    while (holds + 1 < steps.length && steps[(k + holds + 1) % steps.length].hold && k + holds + 1 < count) holds++;
    const t0 = at(k),
      end = holds ? at(k + holds + 1) - stepSec * 0.02 : t0 + stepSec * gate,
      sub = s.ratchet,
      len = (end - t0) / sub;
    for (let j = 0; j < sub; j++)
      s.notes.forEach((n, ni) => {
        const jitter = hT ? (r() * 2 - 1) * hT : 0;
        ev.push({
          t: Math.max(0, t0 + j * len + ni * (tr.strum || 0) + jitter),
          dur: sub > 1 ? len * 0.8 : Math.max(0.005, end - t0 - ni * (tr.strum || 0)),
          midi: n + transpose,
          vel: Math.min(1, Math.max(0.05, s.vel * (sub > 1 && j ? 0.85 : 1) + (hV ? (r() * 2 - 1) * hV : 0))),
          slide: s.slide && j == sub - 1,
        });
      });
  }
  return ev;
}

/** Length of a pattern set in seconds. */
const trackSec = (song: Song, tr: Track) => {
  const bpm = song.bpm || 120,
    div = tr.div || song.div || 4,
    pats = Array.isArray(tr.notes) ? tr.notes : [tr.notes],
    steps = pats.reduce((n, s) => n + parsePattern(s, 60).length, 0);
  return steps * (60 / bpm / div);
};

/** Song length in seconds, without the tail. */
export function songLength(song: Song): number {
  const bpm = song.bpm || 120,
    div = song.div || 4,
    barSec = (song.bar || div * 4) * (60 / bpm / div);
  if (song.bars) return song.bars * barSec;
  let sec = 0;
  for (const tr of song.tracks) if (!tr.mute) sec = Math.max(sec, trackSec(song, tr) + (tr.start || 0) * barSec);
  return Math.max(1, Math.ceil(sec / barSec - 1e-9)) * barSec;
}

/** Render a whole song to stereo. Synchronous; see renderSongAsync to keep a page responsive. */
export function renderSong(song: Song, opts: RenderOptions = {}, resolve: Resolve = noResolve): Stereo {
  const job = songJob(song, opts, resolve);
  for (;;) {
    const r = job.next();
    if (r.done) return r.value;
  }
}

/**
 * Render a song in time slices, yielding to the event loop every ~`slice` ms so the page stays responsive.
 * `onProgress` gets 0..1. Same result as renderSong, sample for sample.
 */
export async function renderSongAsync(
  song: Song,
  opts: RenderOptions & { onProgress?: (p: number) => void; slice?: number } = {},
  resolve: Resolve = noResolve,
): Promise<Stereo> {
  const job = songJob(song, opts, resolve),
    slice = opts.slice ?? 12;
  let t = performance.now();
  for (;;) {
    const r = job.next();
    if (r.done) return opts.onProgress?.(1), r.value;
    if (performance.now() - t > slice) {
      opts.onProgress?.(r.value);
      await new Promise((ok) => setTimeout(ok, 0));
      t = performance.now();
    }
  }
}

/** The song renderer as a generator: yields progress (0..1) between units of work, returns the audio. */
function* songJob(song: Song, opts: RenderOptions, resolve: Resolve): Generator<number, Stereo> {
  const sr = opts.sampleRate || 44100,
    seed = opts.seed || 0,
    bodySec = songLength(song),
    // Loops render 2 s of tail and fold it back onto the start.
    extra = song.loop ? 2 : (song.tail ?? 2),
    n = Math.ceil((bodySec + extra) * sr),
    L = new Float32Array(n),
    R = new Float32Array(n),
    verbBus = new Float32Array(n),
    delayBus = new Float32Array(n),
    patches = song.tracks.map((t) => (typeof t.patch == "string" ? resolve(t.patch) : t.patch));

  // Sidechain envelope from the trigger track's note times.
  let duck: Float32Array | undefined;
  const sc = song.sidechain,
    scTrack = sc ? (typeof sc.track == "number" ? sc.track : song.tracks.findIndex((t) => t.patch == sc.track)) : -1;
  if (sc && song.tracks[scTrack]) {
    const i = scTrack,
      rel = sc.release ?? 0.25,
      hits = trackEvents(song, song.tracks[i], patches[i], bodySec, seed + i).map((e) => e.t);
    duck = new Float32Array(n);
    const atk = Math.round(sr * 0.004);
    for (const h of hits) {
      const s0 = Math.round(h * sr),
        e = Math.min(n, s0 + Math.round(rel * sr));
      for (let j = Math.max(0, s0 - atk); j < e; j++) {
        const v = j < s0 ? (j - s0 + atk) / atk : (1 - (j - s0) / (e - s0)) ** 2;
        if (v > duck[j]) duck[j] = v;
      }
    }
  }

  const work = song.tracks.length + 3;
  for (let ti = 0; ti < song.tracks.length; ti++) {
    const tr = song.tracks[ti];
    if (tr.mute) continue;
    const p = patches[ti],
      x = new Float32Array(n),
      cache = new Map<string, Float32Array>();
    const evs = trackEvents(song, tr, p, bodySec, seed + ti);
    const list = voices(p, evs);
    for (let vi = 0; vi < list.length; vi++) {
      const v = list[vi];
      // Identical drum hits reuse renders; 4 takes rotate so repeats are not bit-identical.
      const take = vi % 4,
        // A synced LFO depends on where the note falls on the song clock, so those are not reused.
        key = v.segs.length == 1 && !p.lfo?.sync ? `${v.segs[0].midi}|${v.segs[0].vel.toFixed(3)}|${v.gate.toFixed(4)}|${take}` : "",
        buf = (key && cache.get(key)) || renderVoice(p, v.segs, v.gate, sr, seed * 131 + ti * 17 + take, { bpm: song.bpm || 120, t0: v.t });
      if (key) cache.set(key, buf);
      const s0 = Math.round(v.t * sr);
      for (let i = 0; i < buf.length && s0 + i < n; i++) x[s0 + i] += buf[i];
      yield (ti + vi / list.length) / work;
    }
    // One pass: gain, ducking, sends, then pan (or chorus) into the stereo mix.
    const g = tr.gain ?? 1,
      dk = duck && tr.duck && scTrack != ti ? tr.duck : 0,
      vs = tr.verb ?? p.send?.verb ?? 0,
      ds = tr.delay ?? p.send?.delay ?? 0,
      pan = Math.min(Math.max(tr.pan || 0, -1), 1),
      gl = Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2,
      gr = Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
    for (let i = 0; i < n; i++) {
      const v = x[i] * g * (dk ? 1 - dk * duck![i] : 1);
      x[i] = v;
      if (vs) verbBus[i] += v * vs;
      if (ds) delayBus[i] += v * ds;
      if (!tr.chorus) (L[i] += v * gl), (R[i] += v * gr);
    }
    if (tr.chorus) {
      const [cl, cr] = chorus(x, sr, ...tr.chorus);
      for (let i = 0; i < n; i++) (L[i] += cl[i] * gl), (R[i] += cr[i] * gr);
    }
    yield (ti + 1) / work;
  }

  const bpm = song.bpm || 120;
  if (delayBus.some((v) => v != 0)) {
    const [t, fb, tone] = song.delay || [0.75, 0.4, 3000],
      [dl, dr] = pingPong(delayBus, sr, (t * 60) / bpm, fb, tone ?? 3000);
    for (let i = 0; i < n; i++) {
      L[i] += dl[i];
      R[i] += dr[i];
      verbBus[i] += (dl[i] + dr[i]) * 0.15;
    }
  }
  yield (work - 2) / work;
  if (verbBus.some((v) => v != 0)) {
    const [size, damp] = song.verb || [0.6, 0.5],
      [vl, vr] = reverb(verbBus, sr, size, damp);
    for (let i = 0; i < n; i++) (L[i] += vl[i]), (R[i] += vr[i]);
  }

  yield (work - 1) / work;
  let outL: Float32Array = L,
    outR: Float32Array = R;
  if (song.loop) {
    // Fold everything past the loop point back onto the start, so tails wrap around seamlessly.
    const B = Math.round(bodySec * sr);
    outL = L.slice(0, B);
    outR = R.slice(0, B);
    for (let i = B; i < n; i++) (outL[(i - B) % B] += L[i]), (outR[(i - B) % B] += R[i]);
  }
  if (song.lofi) [outL, outR] = lofi(outL, outR, sr, song.lofi, seed, song.loop ? bodySec : 0);
  master(outL, outR, sr, song);
  if (!song.loop) trimTail(outL, outR, sr);
  const end = song.loop ? outL.length : lastSound(outL, outR) + 1;
  return { left: outL.slice(0, end), right: outR.slice(0, end), sampleRate: sr };
}

/** Master bus: drive, loudness to about -14 dBFS RMS, then a -1 dBFS look-ahead limiter. */
function master(L: Float32Array, R: Float32Array, sr: number, song: Song) {
  const n = L.length;
  if (song.drive) {
    const d = 1 + song.drive,
      k = Math.tanh(d);
    for (let i = 0; i < n; i++) (L[i] = Math.tanh(L[i] * d) / k), (R[i] = Math.tanh(R[i] * d) / k);
  }
  // DC blocker.
  const c = 1 - (2 * Math.PI * 15) / sr;
  let pl = 0,
    yl = 0,
    pr = 0,
    yr = 0,
    sum = 0;
  for (let i = 0; i < n; i++) {
    yl = L[i] - pl + c * yl;
    pl = L[i];
    L[i] = yl;
    yr = R[i] - pr + c * yr;
    pr = R[i];
    R[i] = yr;
    sum += yl * yl + yr * yr;
  }
  const rms = Math.sqrt(sum / (2 * Math.max(1, n))) || 1e-9,
    g = (10 ** (-14 / 20) / rms) * 10 ** ((song.gain || 0) / 20);
  // Cap the boost so a near-silent song does not explode into noise.
  const gain = Math.min(g, 40);
  for (let i = 0; i < n; i++) (L[i] *= gain), (R[i] *= gain);
  limit(L, R, sr, 10 ** (-1 / 20));
}

const lastSound = (L: Float32Array, R: Float32Array) => {
  for (let i = L.length; i--; ) if (Math.abs(L[i]) > 1e-4 || Math.abs(R[i]) > 1e-4) return i;
  return 0;
};

/** Short fade at the very end so a cut tail never clicks. */
function trimTail(L: Float32Array, R: Float32Array, sr: number) {
  const end = lastSound(L, R) + 1,
    f = Math.min(end, Math.round(sr * 0.05));
  for (let i = 0; i < f; i++) {
    const g = i / f;
    L[end - 1 - i] *= g;
    R[end - 1 - i] *= g;
  }
}
