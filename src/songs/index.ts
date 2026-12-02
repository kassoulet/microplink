/** Demo songs: one per style, each named like its kit. They double as examples of the pattern syntax. */
import type { Song } from "../core/types.ts";
import { cinematic, gameBattle, jazz, reggae } from "./acoustic.ts";
import { ambient, chiptune, lofi, synthwave, techno } from "./classic.ts";
import { dnb, dubstep, house, trance } from "./dance.ts";
import { phonk, trap } from "./hiphop.ts";
import { disco, synthpop, vaporwave } from "./retro.ts";

export { hold, rest, times } from "./helpers.ts";

export interface Demo {
  name: string;
  /** Style group, for listings. */
  group: "classic" | "dance" | "hiphop" | "retro" | "acoustic";
  desc: string;
  song: Song;
}

export const DEMOS: Demo[] = [
  { name: "chiptune", group: "classic", desc: "8-bit adventure loop: pulse melody, triangle bass, noise drums", song: chiptune },
  { name: "lofi", group: "classic", desc: "Lofi hip-hop: swung boom-bap, EP chords, music box, tape wobble and vinyl", song: lofi },
  { name: "techno", group: "classic", desc: "Acid techno: 4/4 kick, 303 slides and accents, dub stabs, sidechain", song: techno },
  { name: "ambient", group: "classic", desc: "Ambient: slow pads, airy tones, bells through long delays", song: ambient },
  { name: "synthwave", group: "classic", desc: "Synthwave: octave bass, strings, saw lead, 909 with a tom fill", song: synthwave },
  { name: "house", group: "dance", desc: "Deep house: shuffled hats, organ bass, piano stabs, pumping sidechain", song: house },
  { name: "trance", group: "dance", desc: "Trance: rolling offbeat bass, gated supersaw pad, pluck arps, riser", song: trance },
  { name: "dnb", group: "dance", desc: "Drum & bass at 174: two-step break with ghosts, reese bass, dark pad", song: dnb },
  { name: "dubstep", group: "dance", desc: "Dubstep: half-time drums, tempo-synced wobble answered by a growl", song: dubstep },
  { name: "trap", group: "hiphop", desc: "Trap: sliding 808, hat rolls, bell melody", song: trap },
  { name: "phonk", group: "hiphop", desc: "Phonk: Memphis cowbell melody over a blown-out 808", song: phonk },
  { name: "synthpop", group: "retro", desc: "80s synthpop: gated snare, DX bass, strings, synth brass", song: synthpop },
  { name: "disco", group: "retro", desc: "Disco: octave slap bass, clav, string stabs, open hats", song: disco },
  { name: "vaporwave", group: "retro", desc: "Vaporwave / city pop: chorused EP, fretless slides, slowed tape", song: vaporwave },
  { name: "jazz", group: "acoustic", desc: "Jazz: swung ride, brushes, walking upright bass, EP comping, vibes", song: jazz },
  { name: "reggae", group: "acoustic", desc: "Reggae one-drop: rim and kick on 3, organ skank, dub bass and echo", song: reggae },
  { name: "cinematic", group: "acoustic", desc: "Cinematic: strings, pizzicato, then brass, choir, timpani, impacts", song: cinematic },
  { name: "game-battle", group: "acoustic", desc: "Game battle theme: string ostinato, march snare, timpani, brass", song: gameBattle },
];

export const demos: Record<string, Song> = Object.fromEntries(DEMOS.map((d) => [d.name, d.song]));
