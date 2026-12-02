/** Hip-hop styles: trap and phonk. */
import type { Song } from "../core/types.ts";
import { hold, rest, times } from "./helpers.ts";

// Trap in C minor at 140, half-time. Hat rolls use ratchets (x*3, x*4); the 808 slides on `~`.
const hatA = "x . x . x . x . x . x . x*3 . x .",
  hatB = "x . x . x . x*4 . x . x . x . x*3 x*3",
  bassA = "C2 - - - - - - . C2 - - Eb2~ G2 - - .",
  bassB = "Ab1 - - - - - - . Ab1 - - . G1~ C2 - .";
export const trap: Song = {
  kit: "trap",
  tracks: [
    { patch: "@kick", notes: [rest(32), times(3, "x.......x.x..... x.....x...x....x")] },
    { patch: "@snare", notes: [rest(32), times(6, "........x.......")], verb: 0.15 },
    { patch: "@hat", notes: [rest(32), times(3, `${hatA} ${hatB}`)], gain: 0.7, pan: 0.2 },
    { patch: "@hatOpen", notes: [rest(32), times(3, rest(16) + " ..............x.")], gain: 0.5, pan: -0.2 },
    { patch: "@bass", notes: [rest(32), times(3, `${bassA} ${bassB}`)] },
    { patch: "@lead", notes: ["C5 . Eb5 . G5 . . . F5 . Eb5 . D5 . . .", "Bb4 . C5 . Eb5 . . . D5 . . . . . . ."], gain: 0.7 },
    { patch: "@pad", gain: 0.35, notes: [hold("C3:m", 16), hold("Ab2:maj7", 16)] },
  ],
};

// Phonk in C# minor at 130: the Memphis cowbell melody, blown-out 808 following the kick.
export const phonk: Song = {
  kit: "phonk",
  tracks: [
    { patch: "@lead", notes: ["C#5 . C#5 . E5 . C#5 . F#5 . E5 . C#5 . B4 .", "C#5 . C#5 . E5 . C#5 . G#5 . F#5 . E5 . C#5 ."], gain: 0.8 },
    { patch: "@kick", notes: [rest(32), times(6, "x..x..x...x..x..")] },
    { patch: "@clap", notes: [rest(32), times(6, "....x.......x...")] },
    { patch: "@hat", notes: "x.x.x.x.x.x.xxxx", gain: 0.6, pan: 0.2 },
    { patch: "@bass", notes: [rest(32), times(3, "C#2 . . C#2 . . C#2 . . . E2 . . B1 . . A1 . . A1 . . A1 . . . B1 . . G#1 . .")] },
    { patch: "@pad", gain: 0.4, notes: [hold("C#3:m", 16), hold("A2:maj7", 16)] },
  ],
};
