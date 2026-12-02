/**
 * microplink: music as code.
 *
 *   import { playSong, playNote } from "microplink";
 *   playSong("lofi", { loop: true });
 *   playNote("bass-acid", "C2");
 *
 * Patches and songs are plain data. Importing from "microplink" includes every preset and demo song so
 * names work as strings; "microplink/core" is the engine alone (pass Patch objects).
 */
import * as core from "./core/index.ts";
import type { Patch, RenderOptions, Song } from "./core/types.ts";
import type { Kit } from "./kits/index.ts";
import { PRESETS, presets } from "./presets/index.ts";
import { DEMOS, demos } from "./songs/index.ts";
import { applyKit, kits } from "./kits/index.ts";

export * from "./core/index.ts";
export { PRESETS, presets, CATEGORIES } from "./presets/index.ts";
export type { Preset, Category } from "./presets/index.ts";
export { DEMOS, demos, rest, times, hold } from "./songs/index.ts";
export type { Demo } from "./songs/index.ts";
export { KITS, kits, applyKit } from "./kits/index.ts";
export type { Kit, Role } from "./kits/index.ts";

// Edit distance, for "did you mean" on typos.
const dist = (a: string, b: string) => {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] == b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return d[b.length];
};
const suggest = (name: string, all: string[]) => {
  const close = all.filter((n) => dist(n, name) <= 2 || n.includes(name)).slice(0, 4);
  return close.length ? `. Did you mean ${close.join(", ")}?` : "";
};

/** A preset by name ("bass-acid"). */
export function patch(name: string): Patch {
  const p = presets[name];
  if (!p && name.startsWith("@")) throw new Error(`microplink: "${name}" is a kit role: set the song's kit, e.g. { kit: "techno", tracks: [...] }`);
  if (!p) throw new Error(`microplink: no preset called "${name}"${suggest(name, Object.keys(presets))}`);
  return p;
}

/** A demo song by name ("lofi"). */
export function song(name: string): Song {
  const s = demos[name];
  if (!s) throw new Error(`microplink: no demo song called "${name}"${suggest(name, Object.keys(demos))}`);
  return s;
}

/** A style kit by name ("trap"): its roles, tempo and effect defaults. */
export function kit(name: string): Kit {
  const k = kits[name];
  if (!k) throw new Error(`microplink: no kit called "${name}"${suggest(name, Object.keys(kits))}`);
  return k;
}

/** A song with its kit applied (`@role` patches resolved, kit defaults filled in). Songs without a kit pass through. */
export const withKit = (s: Song): Song => (s.kit ? applyKit(s, kit(s.kit)) : s);

const P = (p: Patch | string) => (typeof p == "string" ? patch(p) : p),
  S = (s: Song | string) => withKit(typeof s == "string" ? song(s) : s);

/** Render a song (object or demo name) to stereo; track patches may be preset names. */
export const renderSong = (s: Song | string, o?: RenderOptions) => core.renderSong(S(s), o, patch);
/** Render a song without blocking the page: await renderSongAsync("lofi", { onProgress }). */
export const renderSongAsync = (s: Song | string, o?: Parameters<typeof core.renderSongAsync>[1]) => core.renderSongAsync(S(s), o, patch);
/** Pre-render a song to an AudioBuffer (time-sliced): const music = await loadSong("chiptune", { loop: true }). */
export const loadSong = (s: Song | string, o: Parameters<typeof core.loadSong>[1] = {}) => core.loadSong(S(s), { resolve: patch, ...o });
/** Render one note of a patch (object or preset name). */
export const renderNote = (p: Patch | string, note?: string | number, dur?: number, o?: RenderOptions & { vel?: number }) => core.renderNote(P(p), note, dur, o);
/** Play one note: playNote("keys-ep", "E4", { dur: 1 }). */
export const playNote = (p: Patch | string, note?: string | number, o?: Parameters<typeof core.playNote>[2]) => core.playNote(P(p), note, o);
/** Render and play a song: playSong("techno", { loop: true }). */
export const playSong = (s: Song | string, o: Parameters<typeof core.playSong>[1] = {}) => core.playSong(S(s), { resolve: patch, ...o });
/** Song length in seconds (without the effect tail). */
export const songLength = (s: Song | string) => core.songLength(S(s));
