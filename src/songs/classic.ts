/** The original five demo songs (chiptune, lofi, techno, ambient, synthwave). */
import type { Song } from "../core/types.ts";
import { hold, rest, times } from "./helpers.ts";


const chiptune: Song = {
  kit: "chiptune",
  tracks: [
    {
      patch: "@lead",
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
      patch: "@arp",
      gain: 0.55,
      pan: 0.3,
      notes: [times(4, "A4 C5 E5 A5"), times(4, "F4 A4 C5 F5"), times(4, "C5 E5 G5 C6"), times(4, "G4 B4 D5 G5")],
    },
    {
      patch: "@bass",
      notes: [
        "A2 . A3 . A2 . A3 . A2 . A3 . A2 . E3 .",
        "F2 . F3 . F2 . F3 . F2 . F3 . F2 . C3 .",
        "C3 . C4 . C3 . C4 . C3 . C4 . C3 . G3 .",
        "G2 . G3 . G2 . G3 . G2 . G3 . B2 . D3 .",
      ],
    },
    { patch: "@kick", notes: "x.....x.x......." },
    { patch: "@snare", notes: [...Array(7).fill("....x.......x..."), "....x.......x.xx"] },
    { patch: "@hat", notes: "x.x.x.x.x.x.x.xx", gain: 0.8, pan: -0.25 },
  ],
};

const lofi: Song = {
  kit: "lofi",
  tracks: [
    {
      patch: "@chords",
      div: 2,
      strum: 0.018,
      human: [0.006, 0.08],
      verb: 0.25,
      chorus: [0.5, 3, 0.3],
      notes: ["D3:m9 - - - - - - .", "G2:13 - - - - - - .", "C3:maj9 - - - - - - .", "A2:m9 - - - - - - ."],
    },
    {
      patch: "@bass",
      div: 2,
      human: [0.008, 0.1],
      notes: ["D2 - - A1 D2 - . F2", "G1 - - D2 G1 - B1 .", "C2 - - G1 C2 - . E2", "A1 - - E2 A1 - G1 ."],
    },
    {
      patch: "@lead",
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
    { patch: "@kick", notes: "x......x..x.....", human: [0.004, 0.05] },
    { patch: "@snare", notes: "....x.......x...", verb: 0.15, human: [0.006, 0.05] },
    { patch: "@hat", notes: "x.o.x.o.x.o.x.ox", pan: 0.2, human: [0.008, 0.12] },
    { patch: "@perc", notes: "..o...o...o...o.", gain: 0.5, pan: -0.3 },
  ],
};

const acidA = "F1 F2~ F1 . D#2! F1 F2 . F1 G#1~ C2! F1 . F2~ D#2 F1",
  acidB = "F1 . F2! F1 G#1 . C2~ D#2 F1 F1 F2~ G#2! . F1 C2 D#2";
const techno: Song = {
  kit: "techno",
  tracks: [
    { patch: "@kick", notes: "x...x...x...x..." },
    { patch: "@hat", notes: "xoxoxoXoxoxoxoXo", gain: 0.9, pan: 0.15, duck: 0.3 },
    { patch: "@hatOpen", notes: [rest(32), times(6, "..x...x...x...x.")], duck: 0.4, pan: -0.1 },
    { patch: "@clap", notes: [rest(64), times(4, "....x.......x...")], verb: 0.25 },
    { patch: "@bass", notes: [rest(32), acidA, acidB, acidA, acidB, acidA, acidB], duck: 0.5, delay: 0.12 },
    {
      patch: "@chords",
      notes: [rest(64), times(4, ". . . . . . F3:m7 . . . . . . . . F3:m7?")],
      delay: 0.4,
      verb: 0.3,
      duck: 0.6,
      pan: -0.2,
    },
    { patch: "@fx", notes: [rest(96), "x " + rest(31)], gain: 0.7, duck: 0.3 },
  ],
};

const ambient: Song = {
  kit: "ambient",
  div: 2,
  tracks: [
    {
      patch: "@pad",
      chorus: [0.3, 5, 0.5],
      notes: [hold("C3:maj7", 16), hold("A2:m9", 16), hold("F2:maj9", 16), hold("G2:sus4", 8) + " " + hold("G2:sus2", 8)],
    },
    {
      patch: "@fx",
      gain: 0.6,
      notes: [hold("C4", 16), hold("E4", 16), hold("A3", 16), hold("B3", 16)],
    },
    {
      patch: "@lead",
      gain: 0.55,
      delay: 0.45,
      verb: 0.5,
      pan: 0.25,
      notes: ["G5 . . . . . E5 . . . . . . . . .", ". . . . C6 . . . B5 . . . . . . .", "A5 . . . . . . . . . . . E5 . . .", ". . . . D5 . . . . . . . . . . ."],
    },
    { patch: "@bass", gain: 0.6, notes: [hold("C2", 16), hold("A1", 16), hold("F1", 16), hold("G1", 16)] },
  ],
};

const synthwave: Song = {
  kit: "synthwave",
  tracks: [
    { patch: "@bass", div: 4, notes: [times(8, "A1 A2"), times(8, "F1 F2"), times(8, "G1 G2"), times(8, "E1 E2")], duck: 0.35, gate: 0.6 },
    {
      patch: "@chords",
      div: 1,
      chorus: [0.4, 4, 0.4],
      notes: ["A3:m - - -", "F3:maj7 - - -", "G3:maj - - -", "E3:m - - -"],
      duck: 0.5,
      gain: 0.8,
    },
    {
      patch: "@lead",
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
    { patch: "@kick", notes: "x.......x......." },
    { patch: "@snare", notes: "....x.......x...", verb: 0.45 },
    { patch: "@hat", notes: "x.x.x.x.x.x.x.x.", gain: 0.8, pan: 0.2 },
    { patch: "tom-high", notes: [rest(112), "........x.x....."], verb: 0.3, pan: 0.3 },
    { patch: "tom-mid", notes: [rest(112), "............x.x."], verb: 0.3 },
    { patch: "tom-low", notes: [rest(112), "..............x."], verb: 0.3, pan: -0.3 },
  ],
};

export { chiptune, lofi, techno, ambient, synthwave };
