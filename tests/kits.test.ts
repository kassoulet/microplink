import { describe, expect, it } from "vitest";
import { renderVoice } from "../src/core/index.ts";
import type { Patch } from "../src/core/types.ts";
import { DEMOS, KITS, kit, parsePattern, presets, renderSong, songLength, withKit } from "../src/index.ts";

const sr = 8000;

describe("tempo-synced LFO", () => {
  // A square amp LFO: the voice is on for half of each period, silent for the other half.
  const gate: Patch = { osc: [{ wave: "sine" }], amp: { a: 0.001, s: 1, r: 0.01 }, lfo: { sync: 0.5, wave: "square", amp: 1 } };
  const onFraction = (x: Float32Array, from: number, to: number) => {
    let on = 0;
    for (let i = Math.round(from * sr); i < Math.round(to * sr); i++) on += Math.abs(x[i]) > 0.05 ? 1 : 0;
    return on / Math.round((to - from) * sr);
  };
  it("follows the tempo: 1/8 note at 120 bpm is a 0.25 s period", () => {
    const x = renderVoice(gate, [{ t: 0, midi: 69, vel: 1 }], 1, sr, 0, { bpm: 120, t0: 0 });
    // First half of each period is the square's high half, which is the gated-off part of `1 - amp * high`.
    expect(onFraction(x, 0.01, 0.12)).toBeLessThan(0.1);
    expect(onFraction(x, 0.135, 0.24)).toBeGreaterThan(0.6);
    expect(onFraction(x, 0.26, 0.37)).toBeLessThan(0.1);
    const fast = renderVoice(gate, [{ t: 0, midi: 69, vel: 1 }], 1, sr, 0, { bpm: 240, t0: 0 });
    expect(onFraction(fast, 0.07, 0.12)).toBeGreaterThan(0.6);
  });
  it("runs on the song clock: a note starting mid-period joins in phase", () => {
    const late = renderVoice(gate, [{ t: 0, midi: 69, vel: 1 }], 1, sr, 0, { bpm: 120, t0: 0.125 });
    expect(onFraction(late, 0.01, 0.11)).toBeGreaterThan(0.6);
  });
});

describe("kits", () => {
  it("map every role to an existing preset", () => {
    for (const k of KITS) for (const [role, name] of Object.entries(k.roles)) expect(presets[name], `${k.name} @${role} -> ${name}`).toBeDefined();
  });
  it("each have a demo song of the same name that uses the kit", () => {
    for (const k of KITS) expect(DEMOS.find((d) => d.name == k.name)?.song.kit).toBe(k.name);
    expect(DEMOS.length).toBe(KITS.length);
  });
  it("resolve @roles, defaults and sidechain names", () => {
    const s = withKit({ kit: "techno", tracks: [{ patch: "@hat", notes: "x" }, { patch: "@kick", notes: "x" }] });
    expect(s.tracks.map((t) => t.patch)).toEqual(["hat-closed", "kick-techno"]);
    expect(s.bpm).toBe(128);
    expect(s.sidechain).toEqual({ track: 1, release: 0.22 });
    // the song's own fields win over the kit's
    expect(withKit({ kit: "techno", bpm: 140, tracks: [] }).bpm).toBe(140);
    // a kit sidechain on a role the song does not use is dropped
    expect(withKit({ kit: "techno", tracks: [{ patch: "@hat", notes: "x" }] }).sidechain).toBeUndefined();
  });
  it("give helpful errors", () => {
    expect(() => kit("trapp")).toThrow(/Did you mean trap/);
    expect(() => withKit({ kit: "trap", tracks: [{ patch: "@banjo", notes: "x" }] })).toThrow(/no role "@banjo".*@kick/);
    expect(() => renderSong({ tracks: [{ patch: "@kick", notes: "x" }] })).toThrow(/kit role/);
  });
  it("demo tracks cover whole bars that divide the song", () => {
    for (const d of DEMOS) {
      const s = withKit(d.song),
        div = s.div || 4,
        bars = Math.round(songLength(s) / ((60 / (s.bpm || 120)) * 4));
      for (const t of s.tracks) {
        const steps = (Array.isArray(t.notes) ? t.notes : [t.notes]).reduce((n, p) => n + parsePattern(p, 60).length, 0),
          trackBars = steps / ((t.div || div) * 4);
        expect(Number.isInteger(trackBars) && bars % trackBars == 0, `${d.name} ${String(t.patch)}: ${trackBars} bars of ${bars}`).toBe(true);
      }
    }
  });
});
