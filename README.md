# microplink

**Music as code.** Drums, basses, leads, pads and keys for 18 styles, from chiptune, lofi and techno to trap, disco, jazz and cinematic,
plus a tiny text sequencer. Every instrument is a few readable numbers; every song is a few lines of
patterns. Deterministic synthesis, no samples, no audio files. It renders in the browser (Web Audio) or to WAV
from Node.

The sibling of [plinkfx](https://github.com/maximilianfeix/plinkfx) (game sound effects as code), built for music.

```js
import { playSong, playNote } from "microplink";

playSong("lofi", { loop: true }); // one of the 18 demo songs
playNote("bass-acid", "C2", { dur: 0.25 });
```

```js
import { playSong } from "microplink";

playSong({
  bpm: 124,
  sidechain: { track: 0 },
  tracks: [
    { patch: "kick-909", notes: "x...x...x...x..." },
    { patch: "hat-open", notes: "..x...x...x...x." },
    { patch: "clap", notes: "....x.......x..." },
    { patch: "bass-acid", notes: "C2 C3~ C2 . Eb2! C2 C3 . C2 F2~ G2! C2 . C3~ Bb2 C2", duck: 0.5 },
    { patch: "keys-stab", notes: ". . . . . . C4:m7 . . . . . . . . .", delay: 0.4, duck: 0.6 },
  ],
});
```

## What's inside

| Category | Presets | |
|---|---:|---|
| Drums & percussion | 38 | `kick-808` `kick-909` `kick-techno` `kick-lofi` `kick-chip` `snare-808` `snare-909` `snare-lofi` `snare-chip` `snare-rim` `clap` `hat-closed` `hat-open` `hat-lofi` `hat-chip` `shaker` `ride` `crash` `tom-low` `tom-mid` `tom-high` `cowbell` `clave` `conga` `noise-chip` `hat-shuffle` `kick-dnb` `snare-dnb` `snare-ghost` `hat-trap` `snare-trap` `cowbell-phonk` `snare-gated` `hat-disco` `snare-brush` `kick-jazz` `timpani` `snare-march` |
| Bass | 21 | `bass-sub` `bass-acid` `bass-acid-square` `bass-reese` `bass-fm` `bass-chip` `bass-chip-pulse` `bass-pluck` `bass-808` `bass-lofi` `bass-wobble` `bass-synthwave` `bass-house` `bass-growl` `bass-808-slide` `bass-808-dist` `bass-dx` `bass-slap` `bass-fretless` `bass-upright` `bass-dub` |
| Leads | 12 | `lead-square` `lead-pulse` `lead-pulse-25` `lead-pwm` `lead-saw` `lead-supersaw` `lead-sync` `lead-whistle` `lead-fm` `lead-acid-sq` `lead-brass` `brass-section` |
| Pads | 10 | `pad-warm` `pad-strings` `pad-glass` `pad-choir` `pad-dark` `pad-chip` `pad-lofi` `pad-air` `pad-gated` `strings-legato` |
| Keys & plucks | 20 | `keys-ep` `keys-piano` `keys-organ` `keys-bell` `keys-marimba` `keys-vibes` `keys-musicbox` `keys-pluck` `keys-guitar` `keys-stab` `keys-synth-pluck` `keys-chip-arp` `keys-house-piano` `keys-trance-pluck` `keys-bell-pluck` `keys-ep-chorus` `keys-clav` `keys-skank` `strings-stab` `strings-pizz` |
| FX & transitions | 5 | `riser` `downlifter` `impact` `laser-zap` `sweep-chip` |

Presets are level-matched, so a fresh song mixes sensibly before you touch a gain.

## Styles and kits

18 styles, each with a demo song (`playSong("trap")`) and a **kit** of the same name: which preset plays
each role, plus the style's tempo and effects. Write your own song in a style with `@role` patches:

```js
playSong({
  kit: "trap", // 140 bpm, its 808, hats, snare, bells...
  tracks: [
    { patch: "@kick", notes: "x.......x.x....." },
    { patch: "@snare", notes: "........x......." },
    { patch: "@hat", notes: "x . x . x . x . x . x . x*3 . x ." },
    { patch: "@bass", notes: "C2 - - - - - - . C2 - - Eb2~ G2 - - ." },
  ],
});
```

| Kit / demo | BPM | |
|---|---:|---|
| `chiptune` | 150 | 8-bit adventure loop: pulse melody, triangle bass, noise drums |
| `lofi` | 78 | Lofi hip-hop: swung boom-bap, EP chords, music box, tape wobble and vinyl |
| `techno` | 128 | Acid techno: 4/4 kick, 303 slides and accents, dub stabs, sidechain |
| `ambient` | 70 | Ambient: slow pads, airy tones, bells through long delays |
| `synthwave` | 100 | Synthwave: octave bass, strings, saw lead, 909 with a tom fill |
| `house` | 122 | Deep house: shuffled hats, organ bass, piano stabs, pumping sidechain |
| `trance` | 138 | Trance: rolling offbeat bass, gated supersaw pad, pluck arps, riser |
| `dnb` | 174 | Drum & bass at 174: two-step break with ghosts, reese bass, dark pad |
| `dubstep` | 140 | Dubstep: half-time drums, tempo-synced wobble answered by a growl |
| `trap` | 140 | Trap: sliding 808, hat rolls, bell melody |
| `phonk` | 130 | Phonk: Memphis cowbell melody over a blown-out 808 |
| `synthpop` | 118 | 80s synthpop: gated snare, DX bass, strings, synth brass |
| `disco` | 116 | Disco: octave slap bass, clav, string stabs, open hats |
| `vaporwave` | 85 | Vaporwave / city pop: chorused EP, fretless slides, slowed tape |
| `jazz` | 120 | Jazz: swung ride, brushes, walking upright bass, EP comping, vibes |
| `reggae` | 75 | Reggae one-drop: rim and kick on 3, organ skank, dub bass and echo |
| `cinematic` | 90 | Cinematic: strings, pizzicato, then brass, choir, timpani, impacts |
| `game-battle` | 160 | Game battle theme: string ostinato, march snare, timpani, brass |

Roles: `@kick` `@snare` `@clap` `@ghost` `@hat` `@hatOpen` `@perc` `@cymbal` `@bass` `@chords` `@keys` `@lead`
`@arp` `@pad` `@fx` (each kit fills the ones that fit its style; `npx microplink kits` lists them). The song's own
fields override the kit's (`bpm`, `swing`, `verb`, `lofi`...), and the sidechain can name a role:
`sidechain: { track: "@kick" }`. The demos live in [src/songs/](src/songs/), the kits in [src/kits/index.ts](src/kits/index.ts).

Hear everything: `npm run gallery -- --serve`, then open http://localhost:8137 (presets you can play with
your computer keyboard, the demo songs, and a live song editor with WAV download).

## Patterns

One token per step (16th notes by default). Tracks loop their pattern for the length of the song.

```text
"x...x...x...x..."       drum string: x hit, X accent, o ghost, . rest (one char per step)
"x... x... x..X x.o."    spaces between groups are fine
"C4 - E4 . G4 . C5 -"    notes; - holds the previous note (tie)
"A3:m7 - - - F3:maj7"    chords: root:quality, with /1 /2 inversions ("C4:maj7/1")
"C4+E4+G4"               several notes at once
"C2! C2? C2~ C2*3"       ! accent, ? ghost, ~ slide into the next note (mono patches), *3 ratchet / roll
"60 64 67"               MIDI numbers work too
["bar 1 ...", "bar 2 ..."]  an array plays its patterns in order, then loops
```

Chord qualities: `maj` `m` `dim` `aug` `sus2` `sus4` `5` `6` `m6` `7` `maj7` `m7` `m7b5` `dim7` `mmaj7` `9` `maj9`
`m9` `add9` `madd9` `11` `m11` `13` `7sus4`.

Helpers for building pattern text: `rest(16)`, `times(4, "A4 C5 E5 A5")`, `hold("C3:maj7", 16)`.

### Song fields

| Field | Default | |
|---|---|---|
| `kit` | | a style kit: `@role` patches and the kit's tempo and effects (see above) |
| `bpm` | 120 | |
| `div` | 4 | steps per beat (4 = 16ths) |
| `swing` | 0 | 0..0.5, delays every odd step |
| `bars` | longest track | length in bars |
| `transpose` | 0 | semitones, for the whole song |
| `verb` | `[0.6, 0.5]` | reverb `[size, damping]` (tracks send to it) |
| `delay` | `[0.75, 0.4, 3000]` | ping-pong delay `[time in beats, feedback, tone Hz]` |
| `sidechain` | | `{ track: 0, release: 0.25 }`: tracks with `duck` pump to that track's hits (`track` may be an index, a patch name or `"@kick"`) |
| `lofi` | | `{ wow, flutter, crackle, hiss, tone, bits, rate }` tape and vinyl on the master |
| `drive` | 0 | master saturation |
| `gain` | 0 | dB. Songs are normalised to about -14 dBFS RMS and limited at -1 dBFS |
| `loop` | false | render a seamless loop: effect tails wrap around to the start |
| `tail` | 2 | seconds rendered after the last bar |

### Track fields

`patch` (preset name or a patch object), `notes`, `div`, `octave` (for notes and chords without one),
`transpose`, `gain`, `pan` (-1..1), `verb` and `delay` sends (0..1), `chorus` `[rate Hz, depth ms, mix]`,
`duck` (sidechain amount), `gate` (note length as a fraction of a step, default 0.9), `strum` (seconds between
chord notes), `human` `[timing s, velocity]` random humanisation, `start` (bars of silence first), `mute`.

## Patches

A patch is plain data. Oscillators are mixed, then go through a filter, an amp envelope and saturation:

```js
const acid = {
  mono: true, glide: 0.07,                       // ~ slides glide without retriggering
  osc: [{ wave: "saw" }],
  amp: { a: 0.002, s: 1, r: 0.03 },              // ADSR
  filter: { freq: 260, q: 11, env: 3.6, d: 0.22, s: 0, kt: 0.4, vel: 1.6 },
  drive: 1.2,
};
playNote(acid, "C2");
```

- **Waves:** `sine` `triangle` `square` `saw` (band-limited), `noise` `pink` `brown`, `crunch` (8-bit sample-and-hold
  noise), `nes` (4-bit triangle), `metal` (808 cymbal squares), `modal` (struck bars: marimba, bells), `pluck`
  (Karplus-Strong string), `organ` (drawbar harmonics).
- **Per oscillator:** `semi` `cents` `fixed` (Hz, ignores the note) `gain` `duty` `pwm` `voices` + `detune` (unison),
  `drop` (pitch envelope, for kicks and zaps) `fm` `ring` `sync` `modes` `ring_t` `damp` `blend` `harmonics`, and its own
  `env`, `filter`, `drive` and start offset `at`.
- **Per patch:** `amp` (ADSR), `filter` and `filter2` (`lp` `hp` `bp` `notch`, with envelope, key and velocity tracking
  and LFO), `lfo` (`pitch` vibrato, `amp` tremolo, `pwm`, with `delay`; `rate` in Hz or `sync` in beats, e.g.
  `sync: 0.25` for 1/16-note wobbles and trance gates locked to the song tempo), `glide`, `mono`, `oneShot` (drums: ignore
  note length), `drift` (analog/tape pitch wander), `bits`, `drive`, `gain`, `note` (the pitch `x` plays), and
  `send` (default reverb/delay sends).

Every field is typed and documented in [src/core/types.ts](src/core/types.ts). Patches are free to tweak in the
gallery's editor: paste a patch object in place of a preset name.

## In a browser or a game

Rendering happens up front (deterministic, so it sounds the same everywhere), then plays as an AudioBuffer.

```js
import { loadSong, playBuffer, unlockAudio } from "microplink";

unlockAudio(); // browsers start audio after the first click or key press
const music = await loadSong("chiptune", { loop: true, onProgress: (p) => bar.style.width = p * 100 + "%" });
const voice = playBuffer(music, { loop: true });
// ...
voice.stop(1); // fade out over a second
```

`loadSong` and `renderSongAsync` work in time slices so the page never freezes; `renderSong` is the
synchronous version. Everything is safe to import on the server.

The engine alone, without presets or demos: `import { renderSong, playNote } from "microplink/core"` with patch objects.

## CLI

```bash
npx microplink list [bass]                       # presets (by category)
npx microplink demos                             # demo songs
npx microplink kits [trap]                       # style kits and their roles
npx microplink note bass-acid C2 --dur 0.3 -o acid.wav
npx microplink song lofi -o lofi.wav             # a demo, or your own song.json
npx microplink song my-song.json --loop -o loop.wav
npx microplink export pack/                      # every preset (C notes per octave) and every demo, as WAV
```

## Develop

```bash
npm install
npm test            # engine and library tests (tuning, timing, determinism, no clipping)
npm run gallery -- --serve
npm run levels      # after editing presets: re-measure and level-match them
npm run build       # dist/: ESM bundles, CLI, type declarations
```

Requires Node 18+ to use, Node 20+ to develop.

## License

Engine and tooling: MIT (see [LICENSE](LICENSE); a few DSP building blocks come from plinkfx).
Presets, demo songs and everything you render from them: CC0, see [LICENSE-SOUNDS](LICENSE-SOUNDS).
