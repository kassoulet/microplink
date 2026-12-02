/** Acoustic and soundtrack styles: jazz, reggae, cinematic, game battle. */
import type { Song } from "../core/types.ts";
import { hold, rest, times } from "./helpers.ts";

// Jazz in F, 8th-note grid (the kit sets div 2) with triplet swing: ii-V-I, walking bass, brushes, EP comping.
const jazzChords = ["G3:m7", "C3:9", "F3:maj7", "F3:maj7", "D3:m7", "G3:7", "G3:m7", "C3:9"];
export const jazz: Song = {
  kit: "jazz",
  tracks: [
    { patch: "@cymbal", notes: "x . x x x . x x", gain: 0.7, pan: 0.3 },
    { patch: "@hat", notes: ". . x . . . x .", gain: 0.6, pan: -0.2 },
    { patch: "@kick", notes: "o . o . o . o .", gain: 0.5 },
    { patch: "@snare", notes: ". . x . . . x .", gain: 0.6, pan: 0.1 },
    {
      patch: "@bass",
      div: 1,
      notes: ["G2 A2 Bb2 B2", "C3 Bb2 G2 E2", "F2 A2 C3 E3", "F2 A2 C3 C#3", "D3 C3 A2 F2", "G2 B2 D3 F3", "G2 F2 D2 Bb1", "C2 E2 G2 Bb2"],
    },
    { patch: "@chords", strum: 0.012, human: [0.006, 0.08], verb: 0.2, notes: jazzChords.map((c) => `${c} . . ${c}? . . . .`) },
    {
      patch: "@lead",
      verb: 0.3,
      human: [0.008, 0.1],
      notes: [rest(32), "A4 . F4 . D5 - C5 .", "B4 - - . G4 . F4 .", "Bb4 . D5 . F5 - E5 .", "E5 - - - . . . ."],
    },
  ],
};

// Reggae one-drop in A minor at 75: kick and rim together on beat 3, organ skank on 2 and 4, dub echo.
export const reggae: Song = {
  kit: "reggae",
  tracks: [
    { patch: "@kick", notes: "........x......." },
    { patch: "@snare", notes: "........x.......", delay: 0.2 },
    { patch: "@hat", notes: "x.o.x.o.x.o.x.o.", gain: 0.35, pan: 0.2 },
    {
      patch: "@chords",
      pan: -0.15,
      notes: ["A3:m", "G3:maj", "F3:maj", "G3:maj"].map((c) => `. . . . ${c} . . . . . . . ${c} . . .`),
    },
    {
      patch: "@bass",
      notes: [
        "A1 - - . . . E2 . A1 . C2 . D2 . C2 .",
        "G1 - - . . . D2 . G1 . B1 . D2 . B1 .",
        "F1 - - . . . C2 . F1 . A1 . C2 . A1 .",
        "G1 - - . . . D2 . G1 . . . D2 . E2 .",
      ],
    },
    { patch: "@keys", gain: 0.3, notes: [rest(64), hold("A3:m", 16), hold("G3:maj", 16), hold("F3:maj", 16), hold("G3:maj", 16)] },
  ],
};

// Cinematic in D minor at 90: Dm Bb F C, strings and pizzicato, then brass, choir and timpani from bar 5.
export const cinematic: Song = {
  kit: "cinematic",
  tracks: [
    { patch: "@chords", notes: [hold("D3:m", 16), hold("Bb2:maj", 16), hold("F3:maj", 16), hold("C3:maj", 16)] },
    {
      patch: "@arp",
      div: 2,
      gain: 0.6,
      pan: 0.25,
      notes: ["D4 A3 D4 F4 D4 A3 D4 F4", "D4 Bb3 D4 F4 D4 Bb3 D4 F4", "C4 A3 C4 F4 C4 A3 C4 F4", "C4 G3 C4 E4 C4 G3 C4 E4"],
    },
    {
      patch: "@lead",
      notes: [
        rest(64),
        "D4 - - - - - A4 - F4 - - - E4 - D4 -",
        "F4 - - - - - - - D4 - - - - - - -",
        "C5 - - - A4 - - - F4 - - - A4 - C5 -",
        "E5 - - - - - - - - - - - . . . .",
      ],
    },
    { patch: "@perc", notes: [rest(64), times(4, "D2 . . . . . . . D2 . D2 . A1 . . .")] },
    { patch: "@pad", gain: 0.5, notes: [rest(64), hold("D3:m", 16), hold("Bb2:maj", 16), hold("F3:maj", 16), hold("C3:maj", 16)] },
    { patch: "@bass", gain: 0.5, notes: [hold("D2", 16), hold("Bb1", 16), hold("F1", 16), hold("C2", 16)] },
    { patch: "@fx", notes: times(2, "x " + rest(63)), gain: 0.8 },
    { patch: "@cymbal", notes: [rest(64), "x " + rest(63)], gain: 0.6 },
  ],
};

// Game battle theme in E minor at 160: Em C D B, string ostinato, march snare, timpani, brass melody from bar 5.
export const gameBattle: Song = {
  kit: "game-battle",
  tracks: [
    { patch: "@kick", notes: "x...x...x...x..." },
    { patch: "@snare", notes: "X.o.x.o.X.o.xxx.", gain: 0.6, pan: -0.15 },
    {
      patch: "@perc",
      notes: ["E2 . . . E2 . . . B1 . . . E2 . B1 .", "C2 . . . C2 . . . G1 . . . C2 . G1 .", "D2 . . . D2 . . . A1 . . . D2 . A1 .", "B1 . . . B1 . . . F#1 . . . B1 . F#1 ."],
    },
    {
      patch: "@chords",
      gate: 0.6,
      pan: 0.2,
      notes: [
        "E4 . E4 E4 B4 . E4 E4 G4 . E4 E4 B4 . G4 .",
        "C4 . C4 C4 G4 . C4 C4 E4 . C4 C4 G4 . E4 .",
        "D4 . D4 D4 A4 . D4 D4 F#4 . D4 D4 A4 . F#4 .",
        "B3 . B3 B3 F#4 . B3 B3 D#4 . B3 B3 F#4 . D#4 .",
      ],
    },
    { patch: "@bass", notes: [times(8, "E2 ."), times(8, "C2 ."), times(8, "D2 ."), times(8, "B1 .")] },
    {
      patch: "@lead",
      notes: [
        rest(64),
        "E4 - - - G4 - - - B4 - - - A4 - G4 -",
        "C5 - - - B4 - A4 - G4 - - - E4 - - -",
        "D5 - - - C5 - B4 - A4 - - - F#4 - D4 -",
        "B4 - - - - - - - D#5 - - - F#5 - - -",
      ],
    },
    { patch: "@pad", gain: 0.4, notes: [rest(64), hold("E3:m", 16), hold("C3:maj", 16), hold("D3:maj", 16), hold("B2:maj", 16)] },
    { patch: "@cymbal", notes: times(2, "x " + rest(63)), gain: 0.6 },
  ],
};
