/** Dance styles: house, trance, drum & bass, dubstep. */
import type { Song } from "../core/types.ts";
import { hold, rest, times } from "./helpers.ts";

// Deep house in D minor: Dm9 / Gm9, organ bass, piano stabs, shuffled hats.
export const house: Song = {
  kit: "house",
  tracks: [
    { patch: "@kick", notes: "x...x...x...x..." },
    { patch: "@hat", notes: "..x...x...x...x.", pan: 0.2, duck: 0.2 },
    { patch: "@perc", notes: "xoxoxoxoxoxoxoxo", gain: 0.45, pan: -0.3 },
    { patch: "@clap", notes: [rest(32), times(6, "....x.......x...")], verb: 0.2 },
    {
      patch: "@bass",
      notes: ["D2 . . D2 . . D3 . D2 . . . F2 . . .", "G1 . . G1 . . G2 . G1 . . . Bb1 . C2 ."],
      duck: 0.4,
    },
    {
      patch: "@chords",
      gate: 0.5,
      verb: 0.25,
      delay: 0.15,
      duck: 0.4,
      notes: [rest(32), times(3, "D4:m9 . . D4:m9 . . D4:m9 . . . D4:m9 . . . . . G3:m9 . . G3:m9 . . G3:m9 . . . G3:m9 . . . . .")],
    },
    { patch: "@pad", gain: 0.4, duck: 0.7, notes: [hold("D3:m7", 16), hold("G2:m7", 16)] },
  ],
};

// Trance in A minor: Am F C G, rolling offbeat bass, gated pad, pluck arp, supersaw lead from bar 5.
export const trance: Song = {
  kit: "trance",
  tracks: [
    { patch: "@kick", notes: "x...x...x...x..." },
    { patch: "@hatOpen", notes: "..x...x...x...x.", duck: 0.3, pan: -0.15 },
    { patch: "@hat", notes: "xoxoxoxoxoxoxoxo", gain: 0.6, pan: 0.2 },
    { patch: "@clap", notes: [rest(64), times(4, "....x.......x...")], verb: 0.3 },
    { patch: "@bass", notes: [times(4, ". A1 A1 A1"), times(4, ". F1 F1 F1"), times(4, ". C2 C2 C2"), times(4, ". G1 G1 G1")], duck: 0.6, gate: 0.7 },
    { patch: "@chords", gain: 0.5, duck: 0.5, notes: [hold("A3:m", 16), hold("F3:maj", 16), hold("C4:maj", 16), hold("G3:maj", 16)] },
    {
      patch: "@arp",
      gain: 0.6,
      pan: 0.25,
      duck: 0.4,
      notes: [
        times(2, "A4 C5 E5 A5 C6 A5 E5 C5"),
        times(2, "F4 A4 C5 F5 A5 F5 C5 A4"),
        times(2, "C5 E5 G5 C6 E6 C6 G5 E5"),
        times(2, "G4 B4 D5 G5 B5 G5 D5 B4"),
      ],
    },
    {
      patch: "@lead",
      gain: 0.8,
      duck: 0.4,
      notes: [
        rest(64),
        "E5 - - - - - - - D5 - - - C5 - - -",
        "C5 - - - - - - - A4 - - - C5 - - -",
        "G5 - - - - - - - E5 - - - D5 - - -",
        "D5 - - - - - - - B4 - - - - - - -",
      ],
    },
    { patch: "@fx", gain: 0.7, notes: [rest(32), hold("x", 32), rest(64)] },
    { patch: "@cymbal", notes: [rest(64), "x " + rest(63)], gain: 0.7 },
  ],
};

// Drum & bass in F minor at 174: two-step break with ghost notes, reese bass, dark pad. Drums enter at bar 3.
export const dnb: Song = {
  kit: "dnb",
  tracks: [
    { patch: "@kick", notes: [rest(32), times(6, "x.........x.....")] },
    { patch: "@snare", notes: [rest(32), times(5, "....x.......x..."), "....x.......x.xx"] },
    { patch: "@ghost", notes: [rest(32), times(6, "......o..o....o.")], pan: 0.15 },
    { patch: "@hat", notes: "x.x.x.xox.x.x.xo", gain: 0.7, pan: -0.2 },
    { patch: "@cymbal", notes: [rest(64), times(4, "x...x...x...x...")], gain: 0.5, pan: 0.3 },
    { patch: "@bass", notes: ["F1 - - - - - - - - - Ab1 - - - - -", "Db2 - - - - - - - C2 - - - - - - -"] },
    { patch: "@pad", gain: 0.5, notes: [hold("F3:m9", 32), hold("Db3:maj7", 32)] },
    { patch: "@fx", gain: 0.4, notes: [hold("C5", 32), hold("Ab4", 32)] },
  ],
};

const wobA = hold("F1", 12) + " . . . .",
  wobB = hold("Db2", 6) + " . . " + hold("C2", 8),
  growlA = "F2 - - . F2 - . Eb2 - - - . F2 - Ab2 -",
  growlB = "C2 - - . C2 - . Db2 - - - . F2 - - -";
// Dubstep in F minor at 140, half-time: snare on beat 3, wobble (1/8 synced) answered by a 1/16 growl.
export const dubstep: Song = {
  kit: "dubstep",
  tracks: [
    { patch: "@kick", notes: [rest(32), times(6, "x.........x.....")] },
    { patch: "@snare", notes: [rest(32), times(5, "........x......."), "........x...x.xx"], verb: 0.2 },
    { patch: "@hat", notes: [rest(32), times(6, "x.x.x.x.x.x.x.x.")], gain: 0.6, pan: 0.2 },
    { patch: "@pad", gain: 0.6, notes: [hold("F3:m", 16), hold("Db3:maj", 16), rest(96)] },
    { patch: "@fx", gain: 0.6, notes: [rest(16), hold("x", 16), rest(96)] },
    { patch: "@cymbal", notes: [rest(32), "x " + rest(95)], gain: 0.7 },
    {
      patch: "@bass",
      notes: [rest(32), wobA, rest(16), wobB, rest(16), wobA, rest(16)],
    },
    {
      patch: "@growl",
      notes: [rest(32), rest(16), growlA, rest(16), growlB, rest(16), growlA],
    },
  ],
};
