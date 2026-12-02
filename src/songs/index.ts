/** Demo songs: one per style. They double as examples of the pattern syntax. */
import type { Song } from "../core/types.ts";

/** `n` steps of rest, as pattern text. */
export const rest = (n: number) => Array(n).fill(".").join(" ");
/** Repeat a pattern string `n` times. */
export const times = (n: number, s: string) => Array(n).fill(s).join(" ");
/** A token held for `n` steps: hold("C3:maj7", 4) -> "C3:maj7 - - -". */
export const hold = (tok: string, n: number) => [tok, ...Array(n - 1).fill("-")].join(" ");

export interface Demo {
  name: string;
  desc: string;
  song: Song;
}

const chiptune: Song = {
  bpm: 150,
  tracks: [
    {
      patch: "lead-pulse",
      octave: 5,
      verb: 0.08,
      notes: [
        // A section over Am F C G
        "E5 - - . A5 - E5 . C5 - D5 - E5 - - .",
        "F5 - - . E5 - D5 . C5 - - . A4 - - .",
        "G4 - C5 . E5 - G5 . E5 - - . C5 - D5 -",
        "D5 - - - B4 - - . G4 - - . . . . .",
        // B section
        "A5 - - . G5 - E5 . A5 - - . C6 - - .",
        "C6 - A5 - F5 - - . A5 - - . F5 - C5 -",
        "E5 - - . G5 - C6 . G5 - E5 . C5 - E5 -",
        "D5 - - - - - B4 - D5 - - - G5 - - .",
      ],
    },
    {
      patch: "keys-chip-arp",
      gain: 0.55,
      pan: 0.3,
      notes: [times(4, "A4 C5 E5 A5"), times(4, "F4 A4 C5 F5"), times(4, "C5 E5 G5 C6"), times(4, "G4 B4 D5 G5")],
    },
    {
      patch: "bass-chip",
      notes: [
        "A2 . A3 . A2 . A3 . A2 . A3 . A2 . E3 .",
        "F2 . F3 . F2 . F3 . F2 . F3 . F2 . C3 .",
        "C3 . C4 . C3 . C4 . C3 . C4 . C3 . G3 .",
        "G2 . G3 . G2 . G3 . G2 . G3 . B2 . D3 .",
      ],
    },
    { patch: "kick-chip", notes: "x.....x.x......." },
    { patch: "snare-chip", notes: [...Array(7).fill("....x.......x..."), "....x.......x.xx"] },
    { patch: "hat-chip", notes: "x.x.x.x.x.x.x.xx", gain: 0.8, pan: -0.25 },
  ],
};

const lofi: Song = {
  bpm: 78,
  swing: 0.14,
  verb: [0.55, 0.6],
  lofi: { wow: 14, flutter: 4, crackle: 0.5, hiss: 0.25, tone: 6500 },
  tracks: [
    {
      patch: "keys-ep",
      div: 2,
      strum: 0.018,
      human: [0.006, 0.08],
      verb: 0.25,
      chorus: [0.5, 3, 0.3],
      notes: ["D3:m9 - - - - - - .", "G2:13 - - - - - - .", "C3:maj9 - - - - - - .", "A2:m9 - - - - - - ."],
    },
    {
      patch: "bass-lofi",
      div: 2,
      human: [0.008, 0.1],
      notes: ["D2 - - A1 D2 - . F2", "G1 - - D2 G1 - B1 .", "C2 - - G1 C2 - . E2", "A1 - - E2 A1 - G1 ."],
    },
    {
      patch: "keys-musicbox",
      gain: 0.5,
      verb: 0.35,
      delay: 0.25,
      human: [0.01, 0.1],
      notes: [
        rest(64),
        "A4 - - . C5 - - . E5 - D5 - C5 - - .",
        "B4 - - . - - - . A4 - G4 - F4 - - .",
        "E4 - - . G4 - - . B4 - - - D5 - - .",
        "C5 - - - - - B4 . A4 - - - - - - .",
      ],
    },
    { patch: "kick-lofi", notes: "x......x..x.....", human: [0.004, 0.05] },
    { patch: "snare-lofi", notes: "....x.......x...", verb: 0.15, human: [0.006, 0.05] },
    { patch: "hat-lofi", notes: "x.o.x.o.x.o.x.ox", pan: 0.2, human: [0.008, 0.12] },
    { patch: "shaker", notes: "..o...o...o...o.", gain: 0.5, pan: -0.3 },
  ],
};

const acidA = "F1 F2~ F1 . D#2! F1 F2 . F1 G#1~ C2! F1 . F2~ D#2 F1",
  acidB = "F1 . F2! F1 G#1 . C2~ D#2 F1 F1 F2~ G#2! . F1 C2 D#2";
const techno: Song = {
  bpm: 128,
  sidechain: { track: 0, release: 0.22 },
  delay: [0.75, 0.45, 2500],
  verb: [0.7, 0.5],
  drive: 0.3,
  tracks: [
    { patch: "kick-techno", notes: "x...x...x...x..." },
    { patch: "hat-closed", notes: "xoxoxoXoxoxoxoXo", gain: 0.9, pan: 0.15, duck: 0.3 },
    { patch: "hat-open", notes: [rest(32), times(6, "..x...x...x...x.")], duck: 0.4, pan: -0.1 },
    { patch: "clap", notes: [rest(64), times(4, "....x.......x...")], verb: 0.25 },
    { patch: "bass-acid", notes: [rest(32), acidA, acidB, acidA, acidB, acidA, acidB], duck: 0.5, delay: 0.12 },
    {
      patch: "keys-stab",
      notes: [rest(64), times(4, ". . . . . . F3:m7 . . . . . . . . F3:m7?")],
      delay: 0.4,
      verb: 0.3,
      duck: 0.6,
      pan: -0.2,
    },
    { patch: "riser", notes: [rest(96), "x " + rest(31)], gain: 0.7, duck: 0.3 },
  ],
};

const ambient: Song = {
  bpm: 70,
  div: 2,
  verb: [0.9, 0.35],
  delay: [1.5, 0.55, 2200],
  tracks: [
    {
      patch: "pad-warm",
      chorus: [0.3, 5, 0.5],
      notes: [hold("C3:maj7", 16), hold("A2:m9", 16), hold("F2:maj9", 16), hold("G2:sus4", 8) + " " + hold("G2:sus2", 8)],
    },
    {
      patch: "pad-air",
      gain: 0.6,
      notes: [hold("C4", 16), hold("E4", 16), hold("A3", 16), hold("B3", 16)],
    },
    {
      patch: "keys-bell",
      gain: 0.55,
      delay: 0.45,
      verb: 0.5,
      pan: 0.25,
      notes: ["G5 . . . . . E5 . . . . . . . . .", ". . . . C6 . . . B5 . . . . . . .", "A5 . . . . . . . . . . . E5 . . .", ". . . . D5 . . . . . . . . . . ."],
    },
    { patch: "bass-sub", gain: 0.6, notes: [hold("C2", 16), hold("A1", 16), hold("F1", 16), hold("G1", 16)] },
  ],
  tail: 5,
};

const synthwave: Song = {
  bpm: 100,
  sidechain: { track: 3, release: 0.3 },
  verb: [0.75, 0.4],
  delay: [0.75, 0.4, 3500],
  tracks: [
    { patch: "bass-synthwave", div: 4, notes: [times(8, "A1 A2"), times(8, "F1 F2"), times(8, "G1 G2"), times(8, "E1 E2")], duck: 0.35, gate: 0.6 },
    {
      patch: "pad-strings",
      div: 1,
      chorus: [0.4, 4, 0.4],
      notes: ["A3:m - - -", "F3:maj7 - - -", "G3:maj - - -", "E3:m - - -"],
      duck: 0.5,
      gain: 0.8,
    },
    {
      patch: "lead-saw",
      delay: 0.3,
      verb: 0.2,
      notes: [
        rest(64),
        "E5 - - - - - D5 - C5 - - - B4 - A4 -",
        "C5 - - - - - - - . . A4 - C5 - F5 -",
        "E5 - - - D5 - - - B4 - - - G4 - - -",
        "B4 - - - - - - - - - - - . . . .",
      ],
    },
    { patch: "kick-909", notes: "x.......x......." },
    { patch: "snare-909", notes: "....x.......x...", verb: 0.45 },
    { patch: "hat-closed", notes: "x.x.x.x.x.x.x.x.", gain: 0.8, pan: 0.2 },
    { patch: "tom-high", notes: [rest(112), "........x.x....."], verb: 0.3, pan: 0.3 },
    { patch: "tom-mid", notes: [rest(112), "............x.x."], verb: 0.3 },
    { patch: "tom-low", notes: [rest(112), "..............x."], verb: 0.3, pan: -0.3 },
  ],
};

export const DEMOS: Demo[] = [
  { name: "chiptune", desc: "8-bit adventure loop: pulse melody, triangle bass, noise drums", song: chiptune },
  { name: "lofi", desc: "Lofi hip-hop: swung boom-bap, EP chords, music box, tape wobble and vinyl", song: lofi },
  { name: "techno", desc: "Acid techno: 4/4 kick, 303 slides and accents, dub stabs, sidechain", song: techno },
  { name: "ambient", desc: "Ambient: slow pads, airy tones, bells through long delays", song: ambient },
  { name: "synthwave", desc: "Synthwave: octave bass, strings, saw lead, gated-ish 909 snare", song: synthwave },
];

export const demos: Record<string, Song> = Object.fromEntries(DEMOS.map((d) => [d.name, d.song]));
