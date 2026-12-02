/**
 * Style kits: for each style, which presets play which role, plus the style's tempo and effect defaults.
 * In a song, `kit: "trap"` lets tracks use `@kick`, `@bass`, `@chords` ... as patches.
 */
import type { Song } from "../core/types.ts";

/** Common roles. Kits may add their own (e.g. dubstep's `growl`). */
export type Role =
  | "kick"
  | "snare"
  | "clap"
  | "ghost"
  | "hat"
  | "hatOpen"
  | "perc"
  | "cymbal"
  | "bass"
  | "chords"
  | "keys"
  | "lead"
  | "arp"
  | "pad"
  | "fx";

export interface Kit {
  name: string;
  desc: string;
  bpm: number;
  swing?: number;
  /** Role -> preset name. */
  roles: Partial<Record<Role, string>> & Record<string, string>;
  /** Style defaults merged under the song's own fields (effects, lofi, sidechain as "@kick", ...). */
  song?: Partial<Song>;
}

export const KITS: Kit[] = [
  // ---- the original five
  {
    name: "chiptune",
    desc: "8-bit console: pulse leads, triangle bass, noise drums",
    bpm: 150,
    roles: { kick: "kick-chip", snare: "snare-chip", hat: "hat-chip", perc: "noise-chip", bass: "bass-chip", lead: "lead-pulse", arp: "keys-chip-arp", pad: "pad-chip", fx: "sweep-chip" },
  },
  {
    name: "lofi",
    desc: "Lofi hip-hop: dusty boom-bap, EP chords, tape and vinyl",
    bpm: 78,
    swing: 0.14,
    roles: { kick: "kick-lofi", snare: "snare-lofi", hat: "hat-lofi", perc: "shaker", bass: "bass-lofi", chords: "keys-ep", lead: "keys-musicbox", pad: "pad-lofi" },
    song: { verb: [0.55, 0.6], lofi: { wow: 14, flutter: 4, crackle: 0.5, hiss: 0.25, tone: 6500 } },
  },
  {
    name: "techno",
    desc: "Acid techno: hard kick, 303, dub stabs",
    bpm: 128,
    roles: { kick: "kick-techno", clap: "clap", hat: "hat-closed", hatOpen: "hat-open", bass: "bass-acid", chords: "keys-stab", pad: "pad-dark", cymbal: "crash", fx: "riser" },
    song: { sidechain: { track: "@kick", release: 0.22 }, delay: [0.75, 0.45, 2500], verb: [0.7, 0.5], drive: 0.3 },
  },
  {
    name: "ambient",
    desc: "Ambient: slow pads, air, bells in long delays",
    bpm: 70,
    roles: { pad: "pad-warm", chords: "pad-glass", lead: "keys-bell", arp: "keys-musicbox", bass: "bass-sub", fx: "pad-air" },
    song: { verb: [0.9, 0.35], delay: [1.5, 0.55, 2200], tail: 5 },
  },
  {
    name: "synthwave",
    desc: "Synthwave: octave bass, strings, saw lead, 909",
    bpm: 100,
    roles: { kick: "kick-909", snare: "snare-909", hat: "hat-closed", perc: "tom-mid", bass: "bass-synthwave", chords: "pad-strings", lead: "lead-saw", cymbal: "crash" },
    song: { sidechain: { track: "@kick", release: 0.3 }, verb: [0.75, 0.4], delay: [0.75, 0.4, 3500] },
  },
  // ---- dance
  {
    name: "house",
    desc: "House: 4/4 909, shuffled hats, organ bass, piano stabs",
    bpm: 122,
    swing: 0.08,
    roles: { kick: "kick-909", clap: "clap", hat: "hat-shuffle", hatOpen: "hat-open", perc: "shaker", bass: "bass-house", chords: "keys-house-piano", pad: "pad-warm" },
    song: { sidechain: { track: "@kick", release: 0.2 }, verb: [0.6, 0.5] },
  },
  {
    name: "trance",
    desc: "Trance: rolling offbeat bass, gated supersaw, plucked arps",
    bpm: 138,
    roles: { kick: "kick-909", clap: "clap", hat: "hat-closed", hatOpen: "hat-open", bass: "bass-pluck", chords: "pad-gated", lead: "lead-supersaw", arp: "keys-trance-pluck", cymbal: "crash", fx: "riser" },
    song: { sidechain: { track: "@kick", release: 0.25 }, verb: [0.8, 0.4], delay: [0.75, 0.45, 4000] },
  },
  {
    name: "dnb",
    desc: "Drum & bass: two-step breaks at 174, reese bass, dark pads",
    bpm: 174,
    roles: { kick: "kick-dnb", snare: "snare-dnb", ghost: "snare-ghost", hat: "hat-closed", cymbal: "ride", bass: "bass-reese", pad: "pad-dark", fx: "pad-air" },
    song: { verb: [0.7, 0.5], delay: [0.75, 0.4, 3000] },
  },
  {
    name: "dubstep",
    desc: "Dubstep: half-time drums, tempo-synced wobble and growl basses",
    bpm: 140,
    roles: { kick: "kick-909", snare: "snare-trap", hat: "hat-closed", bass: "bass-wobble", growl: "bass-growl", pad: "pad-dark", fx: "riser", cymbal: "crash" },
    song: { verb: [0.6, 0.5], drive: 0.4 },
  },
  // ---- hip-hop
  {
    name: "trap",
    desc: "Trap: sliding 808s, rolling hats, bell melodies",
    bpm: 140,
    roles: { kick: "kick-808", snare: "snare-trap", hat: "hat-trap", hatOpen: "hat-open", perc: "snare-rim", bass: "bass-808-slide", lead: "keys-bell-pluck", pad: "pad-dark" },
    song: { verb: [0.6, 0.5], delay: [0.75, 0.35, 3000] },
  },
  {
    name: "phonk",
    desc: "Phonk: cowbell melodies, blown-out 808, Memphis drums",
    bpm: 130,
    roles: { kick: "kick-808", clap: "clap", hat: "hat-trap", lead: "cowbell-phonk", bass: "bass-808-dist", pad: "pad-dark" },
    song: { drive: 0.6, verb: [0.5, 0.5], lofi: { tone: 9000, crackle: 0.2 } },
  },
  // ---- retro
  {
    name: "synthpop",
    desc: "80s synthpop: gated snare, DX bass, synth brass",
    bpm: 118,
    roles: { kick: "kick-909", snare: "snare-gated", hat: "hat-closed", hatOpen: "hat-open", perc: "tom-mid", bass: "bass-dx", chords: "pad-strings", lead: "lead-brass", cymbal: "crash" },
    song: { verb: [0.7, 0.4], delay: [0.75, 0.35, 3500] },
  },
  {
    name: "disco",
    desc: "Disco & funk: octave slap bass, clav, string stabs, open hats",
    bpm: 116,
    roles: { kick: "kick-909", clap: "clap", hat: "hat-closed", hatOpen: "hat-disco", perc: "cowbell", bass: "bass-slap", keys: "keys-clav", chords: "strings-stab", pad: "pad-strings" },
    song: { verb: [0.6, 0.5] },
  },
  {
    name: "vaporwave",
    desc: "Vaporwave & city pop: chorused EP, fretless bass, slowed tape",
    bpm: 85,
    roles: { kick: "kick-909", snare: "snare-gated", hat: "hat-closed", bass: "bass-fretless", chords: "keys-ep-chorus", pad: "pad-lofi", lead: "lead-whistle" },
    song: { verb: [0.75, 0.5], lofi: { wow: 25, flutter: 6, tone: 5000, hiss: 0.1 } },
  },
  // ---- acoustic / soundtrack
  {
    name: "jazz",
    desc: "Jazz: swung ride, brushes, walking upright bass, EP comping",
    bpm: 120,
    swing: 0.33,
    roles: { kick: "kick-jazz", snare: "snare-brush", hat: "hat-lofi", cymbal: "ride", perc: "snare-rim", bass: "bass-upright", chords: "keys-ep", lead: "keys-vibes" },
    song: { div: 2, verb: [0.5, 0.6] },
  },
  {
    name: "reggae",
    desc: "Reggae & dub: one-drop drums, offbeat skank, deep bass, echo",
    bpm: 75,
    roles: { kick: "kick-lofi", snare: "snare-rim", hat: "hat-closed", bass: "bass-dub", chords: "keys-skank", keys: "keys-organ", pad: "pad-warm" },
    song: { verb: [0.6, 0.5], delay: [0.75, 0.6, 1800] },
  },
  {
    name: "cinematic",
    desc: "Cinematic: strings, brass, pizzicato, timpani, choir, impacts",
    bpm: 90,
    roles: { perc: "timpani", chords: "strings-legato", lead: "brass-section", arp: "strings-pizz", pad: "pad-choir", bass: "bass-sub", cymbal: "crash", fx: "impact" },
    song: { verb: [0.9, 0.4] },
  },
  {
    name: "game-battle",
    desc: "Game battle theme: driving strings, brass melody, march snare",
    bpm: 160,
    roles: { kick: "kick-dnb", snare: "snare-march", perc: "timpani", cymbal: "crash", bass: "bass-synthwave", chords: "strings-stab", lead: "brass-section", pad: "pad-choir" },
    song: { verb: [0.75, 0.45] },
  },
];

export const kits: Record<string, Kit> = Object.fromEntries(KITS.map((k) => [k.name, k]));

/**
 * Apply a kit to a song: `@role` patches become the kit's presets, a sidechain given as "@kick" becomes
 * that track's index, and the kit's tempo, swing and effects fill fields the song leaves out.
 */
export function applyKit(song: Song, k: Kit): Song {
  const role = (r: string) => {
    const p = k.roles[r.slice(1)];
    if (!p) throw new Error(`microplink: kit "${k.name}" has no role "${r}" (roles: ${Object.keys(k.roles).map((x) => "@" + x).join(" ")})`);
    return p;
  };
  const out: Song = { ...k.song, bpm: k.bpm, ...(k.swing != null && { swing: k.swing }), ...song };
  const sc = out.sidechain;
  if (sc && typeof sc.track == "string") {
    const i = song.tracks.findIndex((t) => t.patch == sc.track);
    // A kit default whose role the song does not use is dropped; a song's own bad reference is an error.
    if (i < 0 && song.sidechain) throw new Error(`microplink: sidechain track "${sc.track}" is not a track patch in this song`);
    out.sidechain = i < 0 ? undefined : { ...sc, track: i };
  }
  out.tracks = song.tracks.map((t) => (typeof t.patch == "string" && t.patch.startsWith("@") ? { ...t, patch: role(t.patch) } : t));
  return out;
}
