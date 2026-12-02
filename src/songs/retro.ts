/** Retro styles: 80s synthpop, disco/funk, vaporwave/city pop. */
import type { Song } from "../core/types.ts";
import { hold, rest, times } from "./helpers.ts";

// 80s synthpop in E minor: Em C G D, gated snare, DX bass, strings, synth-brass melody from bar 5.
export const synthpop: Song = {
  kit: "synthpop",
  tracks: [
    { patch: "@kick", notes: "x...x...x...x..." },
    { patch: "@snare", notes: "....x.......x...", verb: 0.25 },
    { patch: "@hat", notes: "x.x.x.x.x.x.x.x.", gain: 0.7, pan: 0.25 },
    { patch: "@bass", notes: [times(4, "E2 . E2 E3"), times(4, "C2 . C2 C3"), times(4, "G1 . G1 G2"), times(4, "D2 . D2 D3")] },
    { patch: "@chords", div: 1, gain: 0.7, chorus: [0.5, 4, 0.4], notes: ["E3:m - - -", "C3:maj - - -", "G3:maj - - -", "D3:maj - - -"] },
    {
      patch: "@lead",
      delay: 0.25,
      verb: 0.2,
      notes: [
        rest(64),
        "B4 - - - G4 - - - E4 - - - G4 - A4 -",
        "G4 - - - - - - - E4 - - - - - - -",
        "D5 - - - B4 - - - G4 - - - B4 - C5 -",
        "A4 - - - - - - - F#4 - - - - - - -",
      ],
    },
    { patch: "@perc", notes: [rest(112), "........x.x.x.x."], verb: 0.3, pan: -0.2 },
    { patch: "@cymbal", notes: [rest(64), "x " + rest(63)], gain: 0.6 },
  ],
};

// Disco in A minor: Am7 / D9, octave slap bass, clav, string stabs, open hats on the offbeat.
export const disco: Song = {
  kit: "disco",
  tracks: [
    { patch: "@kick", notes: "x...x...x...x..." },
    { patch: "@clap", notes: [rest(32), times(6, "....x.......x...")] },
    { patch: "@hatOpen", notes: "..x...x...x...x.", pan: -0.2 },
    { patch: "@hat", notes: "x.x.x.x.x.x.x.x.", gain: 0.5, pan: 0.25 },
    { patch: "@bass", notes: [times(4, "A1 . A2 ."), times(4, "D2 . D3 .")] },
    {
      patch: "@keys",
      gate: 0.4,
      pan: 0.3,
      notes: [
        "A3:m7 . A3:m7? . . A3:m7 . . A3:m7 . . A3:m7? . A3:m7 . .",
        "D3:9 . D3:9? . . D3:9 . . D3:9 . . D3:9? . D3:9 . .",
      ],
    },
    { patch: "@chords", notes: [rest(32), times(3, rest(14) + " E5+A5+C6! . " + rest(14) + " F#5+A5+C6! .")], pan: -0.3 },
    { patch: "@pad", gain: 0.35, notes: [hold("A3:m7", 16), hold("D3:9", 16)] },
    { patch: "@perc", gain: 0.3, notes: [rest(64), times(4, "x..x..x...x..x..")], pan: 0.4 },
  ],
};

// Vaporwave / city pop in F: Fmaj7 Em7 Dm7 Cmaj7, chorused EP, fretless slides, slowed wobbly tape.
export const vaporwave: Song = {
  kit: "vaporwave",
  tracks: [
    { patch: "@chords", strum: 0.02, chorus: [0.6, 4, 0.5], notes: [hold("F3:maj7", 16), hold("E3:m7", 16), hold("D3:m7", 16), hold("C3:maj7", 16)] },
    {
      patch: "@bass",
      notes: [
        "F2 - - . . . C2 . F2 - - . E2~ F2 - .",
        "E2 - - . . . B1 . E2 - - . D2~ E2 - .",
        "D2 - - . . . A1 . D2 - - . C2~ D2 - .",
        "C2 - - . . . G1 . C2 - - . E2~ G2 - .",
      ],
    },
    { patch: "@kick", notes: "x.......x.x....." },
    { patch: "@snare", notes: "....x.......x...", verb: 0.2 },
    { patch: "@hat", notes: "x.x.x.x.x.x.x.x.", gain: 0.5, pan: 0.2 },
    { patch: "@pad", gain: 0.3, notes: [hold("A3", 16), hold("G3", 16), hold("F3", 16), hold("E3", 16)] },
    {
      patch: "@lead",
      delay: 0.3,
      notes: [
        rest(64),
        "A4 - - - C5 - - - E5 - D5 - C5 - - -",
        "B4 - - - - - - - G4 - - - - - - -",
        "A4 - - - F4 - - - A4 - C5 - D5 - - -",
        "E5 - - - - - - - - - - - . . . .",
      ],
    },
  ],
};
