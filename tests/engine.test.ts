import { describe, expect, it } from "vitest";
import { chordOf, midiOf, parsePattern, renderNote, renderSong, songLength, trackEvents, voices, wav } from "../src/core/index.ts";
import type { Patch, Song } from "../src/core/types.ts";

const sr = 44100;
/** Fundamental by autocorrelation over a window. */
const pitch = (x: Float32Array, from = 0.05, len = 0.2) => {
  const a = Math.round(from * sr),
    n = Math.round(len * sr);
  const ac = (l: number) => {
    let s = 0;
    for (let i = a; i < a + n; i++) s += x[i] * x[i + l];
    return s;
  };
  // The first lag that comes close to the best correlation is the period (later peaks are its multiples).
  let best = 0;
  for (let l = 20; l < 1200; l++) best = Math.max(best, ac(l));
  for (let l = 21; l < 1200; l++) {
    const c = ac(l);
    if (c > 0.9 * best && c >= ac(l - 1) && c >= ac(l + 1)) return sr / l;
  }
  return 0;
};
const rms = (x: Float32Array) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);

describe("notes and chords", () => {
  it("parses note names", () => {
    expect(midiOf("C4")).toBe(60);
    expect(midiOf("A4")).toBe(69);
    expect(midiOf("Eb3")).toBe(51);
    expect(midiOf("F#2")).toBe(42);
    expect(midiOf("c", 5)).toBe(72);
    expect(midiOf(64)).toBe(64);
    expect(midiOf("H4")).toBeNaN();
  });
  it("builds chords with inversions", () => {
    expect(chordOf("C4:maj7")).toEqual([60, 64, 67, 71]);
    expect(chordOf("A3:m")).toEqual([57, 60, 64]);
    expect(chordOf("C4:maj/1")).toEqual([64, 67, 72]);
    expect(chordOf("C4:nope")).toEqual([]);
  });
});

describe("patterns", () => {
  it("reads drum strings, also split by spaces", () => {
    const s = parsePattern("x.X. o-..", 36);
    expect(s.map((x) => (x.hold ? "-" : x.notes.length ? x.vel : "."))).toEqual([0.8, ".", 1, ".", 0.45, "-", ".", "."]);
  });
  it("reads notes, chords, suffixes", () => {
    const s = parsePattern("C4 - Eb3! F#2~ A3:m7? x*3 C4+E4 .", 36);
    expect(s[0].notes).toEqual([60]);
    expect(s[1].hold).toBe(true);
    expect(s[2]).toMatchObject({ notes: [51], vel: 1 });
    expect(s[3]).toMatchObject({ notes: [42], slide: true });
    expect(s[4]).toMatchObject({ notes: [57, 60, 64, 67], vel: 0.45 });
    expect(s[5]).toMatchObject({ notes: [36], ratchet: 3 });
    expect(s[6].notes).toEqual([60, 64]);
    expect(s[7].notes).toEqual([]);
  });
  it("rejects garbage with a helpful message", () => {
    expect(() => parsePattern("C4 banana", 60)).toThrow(/banana/);
    expect(() => parsePattern("C4:weird", 60)).toThrow(/chord/);
  });
});

describe("voice rendering", () => {
  const saw: Patch = { osc: [{ wave: "saw" }], amp: { a: 0.005, s: 1, r: 0.05 } };
  it("plays in tune", () => {
    for (const [wave, note, hz] of [["saw", "A4", 440], ["square", "C4", 261.63], ["sine", "E2", 82.41], ["triangle", "G3", 196]] as const) {
      const f = pitch(renderNote({ osc: [{ wave }] }, note, 0.5));
      expect(Math.abs(1200 * Math.log2(f / hz))).toBeLessThan(15);
    }
  });
  it("keeps plucked strings in tune", () => {
    const f = pitch(renderNote({ oneShot: true, amp: { d: 1, s: 0 }, osc: [{ wave: "pluck" }] }, "A3", 1), 0.1);
    expect(Math.abs(1200 * Math.log2(f / 220))).toBeLessThan(15);
  });
  it("is deterministic and seed-dependent for noise", () => {
    const p: Patch = { osc: [{ wave: "noise" }], oneShot: true, amp: { d: 0.1, s: 0 } };
    expect(renderNote(p, 60, 0.1, { seed: 3 })).toEqual(renderNote(p, 60, 0.1, { seed: 3 }));
    expect(renderNote(p, 60, 0.1, { seed: 3 })).not.toEqual(renderNote(p, 60, 0.1, { seed: 4 }));
  });
  it("lasts gate + release, one-shots ignore the gate", () => {
    expect(renderNote(saw, 60, 0.5).length / sr).toBeCloseTo(0.55, 2);
    const hit: Patch = { oneShot: true, amp: { a: 0.001, d: 0.3, s: 0 }, osc: [{ wave: "sine" }] };
    expect(renderNote(hit, 60, 0.01).length / sr).toBeCloseTo(0.301, 2);
  });
  it("glides between legato notes on mono patches", () => {
    const p: Patch = { ...saw, mono: true, glide: 0.05 };
    const v = voices(p, [{ t: 0, dur: 0.25, midi: 48, slide: true }, { t: 0.25, dur: 0.25, midi: 60 }]);
    expect(v).toHaveLength(1);
    expect(v[0].segs.map((s) => s.midi)).toEqual([48, 60]);
    expect(voices({ ...p, mono: false }, [{ t: 0, dur: 0.25, midi: 48, slide: true }, { t: 0.25, dur: 0.25, midi: 60 }])).toHaveLength(2);
  });
  it("never produces NaN for odd parameters", () => {
    const p: Patch = { osc: [{ wave: "square", duty: 2, voices: 50, detune: 400, fm: [0, 99, 0], sync: 3 }], filter: { freq: 1e6, q: 0.001, env: 20 }, drive: 50 };
    const x = renderNote(p, 127, 0.2);
    expect(x.every(Number.isFinite)).toBe(true);
  });
});

describe("songs", () => {
  const song: Song = {
    bpm: 120,
    tracks: [
      { patch: { oneShot: true, amp: { d: 0.2, s: 0 }, osc: [{ wave: "sine", drop: [24, 0.03] }] }, notes: "x...x...x...x..." },
      { patch: { osc: [{ wave: "saw" }], filter: { freq: 800 } }, notes: "C2 - - . . . . . Eb2 - . . G2 . . .", pan: 0.5 },
    ],
  };
  it("computes length from the longest pattern, rounded up to bars", () => {
    expect(songLength(song)).toBeCloseTo(2, 5);
    expect(songLength({ ...song, bars: 3 })).toBeCloseTo(6, 5);
  });
  it("places notes on the grid with swing", () => {
    const ev = trackEvents({ ...song, swing: 0.5 }, { patch: "", notes: "x x x x" }, { osc: [] }, 1);
    expect(ev.map((e) => +e.t.toFixed(4))).toEqual([0, 0.1875, 0.25, 0.4375, 0.5, 0.6875, 0.75, 0.9375]);
  });
  it("holds notes over `-` steps", () => {
    const ev = trackEvents(song, song.tracks[1], { osc: [] }, 2);
    expect(ev[0].dur).toBeGreaterThan(0.35);
    expect(ev[1].dur).toBeGreaterThan(0.2);
    expect(ev[2].dur).toBeLessThan(0.15);
  });
  it("renders stereo at a consistent loudness, no clipping", () => {
    const s = renderSong(song);
    expect(s.left.length).toBe(s.right.length);
    let peak = 0;
    for (let i = 0; i < s.left.length; i++) peak = Math.max(peak, Math.abs(s.left[i]), Math.abs(s.right[i]));
    expect(peak).toBeLessThanOrEqual(0.9);
    expect(20 * Math.log10(rms(s.left))).toBeGreaterThan(-20);
    // panned right: the right channel is louder
    expect(rms(s.right)).toBeGreaterThan(rms(s.left));
  });
  it("renders seamless loops of exactly the song length", () => {
    const s = renderSong({ ...song, loop: true, verb: [0.8, 0.5], tracks: song.tracks.map((t) => ({ ...t, verb: 0.5 })) });
    expect(s.left.length).toBe(2 * sr);
    // the wrapped reverb tail means the start is not silent before the first hit's attack
    expect(Math.abs(s.left[5])).toBeGreaterThan(0);
  });
  it("asks for a resolver when tracks use preset names", () => {
    expect(() => renderSong({ tracks: [{ patch: "kick-909", notes: "x" }] })).toThrow(/no patch called/);
  });
  it("writes valid stereo WAV", () => {
    const s = renderSong(song),
      b = wav(s),
      v = new DataView(b.buffer);
    expect(String.fromCharCode(...b.slice(0, 4))).toBe("RIFF");
    expect(v.getUint16(22, true)).toBe(2);
    expect(v.getUint32(40, true)).toBe(s.left.length * 4);
  });
});
