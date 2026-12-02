import { describe, expect, it } from "vitest";
import { DEMOS, PRESETS, patch, renderNote, renderSong, renderSongAsync, song } from "../src/index.ts";

describe("presets", () => {
  it("have unique kebab-case names and descriptions", () => {
    const names = PRESETS.map((p) => p.name);
    expect(new Set(names).size).toBe(names.length);
    for (const p of PRESETS) {
      expect(p.name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(p.desc.length).toBeGreaterThan(5);
    }
  });
  it.each(PRESETS.map((p) => [p.name, p] as const))("%s renders, finite, audible, not clipping", (_, p) => {
    const x = renderNote(p.patch, undefined, p.cat == "pad" ? 1.5 : p.cat == "fx" ? 3 : 0.4);
    let peak = 0;
    for (const v of x) {
      expect(Number.isFinite(v)).toBe(true);
      peak = Math.max(peak, Math.abs(v));
    }
    expect(peak).toBeGreaterThan(0.05);
    expect(peak).toBeLessThan(1.001);
  });
  it("suggests close names on typos", () => {
    expect(() => patch("bass-acdi")).toThrow(/Did you mean bass-acid/);
  });
});

describe("demo songs", () => {
  it.each(DEMOS.map((d) => [d.name] as const))("%s renders", (name) => {
    const s = renderSong({ ...song(name), bars: 2 }, { sampleRate: 22050 });
    expect(s.left.length).toBeGreaterThan(22050);
    expect(s.left.every(Number.isFinite)).toBe(true);
  });
  it("async rendering gives the same samples and reports progress", async () => {
    const s = { ...song("chiptune"), bars: 1 },
      seen: number[] = [],
      a = await renderSongAsync(s, { sampleRate: 22050, slice: 0, onProgress: (p) => seen.push(p) }),
      b = renderSong(s, { sampleRate: 22050 });
    expect(a.left).toEqual(b.left);
    expect(seen.length).toBeGreaterThan(3);
    expect(seen.at(-1)).toBe(1);
  });
});
