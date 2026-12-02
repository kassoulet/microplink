/**
 * plinksynth data model. Everything is plain data (JSON-friendly): a Patch is an instrument,
 * a Song is tempo + tracks of text patterns. Times are in seconds unless stated, frequencies in Hz.
 */

export type Wave =
  | "sine"
  | "triangle"
  | "square"
  | "saw"
  /** white noise */
  | "noise"
  /** pink noise (-3 dB/oct), softer */
  | "pink"
  /** brown noise (-6 dB/oct), rumble */
  | "brown"
  /** sample-and-hold noise clocked at the note frequency: NES/Game Boy noise channel */
  | "crunch"
  /** six inharmonic squares (TR-808 cymbal/hat metal) */
  | "metal"
  /** decaying sine partials at `modes` ratios: marimba, bells, glass, toms */
  | "modal"
  /** Karplus-Strong plucked string; see `damp`, `blend` */
  | "pluck"
  /** 4-bit stepped triangle (NES triangle channel) */
  | "nes"
  /** additive organ: drawbar-like harmonics, see `harmonics` */
  | "organ";

/** ADSR envelope. `s` is a level 0..1, the others are times in seconds. */
export interface Env {
  /** Attack. Default 0.002. */
  a?: number;
  /** Decay to sustain. Default 0.1. */
  d?: number;
  /** Sustain level 0..1. Default 1. */
  s?: number;
  /** Release after the gate closes. Default 0.05. */
  r?: number;
  /** Curve for decay/release: 1 = linear, higher = more exponential/snappy. Default 3. */
  curve?: number;
}

export type FilterType = "lp" | "hp" | "bp" | "notch";

export interface Filter {
  /** Default "lp". */
  type?: FilterType;
  /** Base cutoff in Hz. */
  freq: number;
  /** Resonance (Q). Default 0.707. Above ~8 it starts to sing. */
  q?: number;
  /** Envelope amount in octaves (negative closes the filter). Uses `a`, `d`, `s` below and the amp release. */
  env?: number;
  a?: number;
  d?: number;
  s?: number;
  /** Key tracking: 1 = the cutoff follows the note pitch fully, 0 = fixed. Default 0. */
  kt?: number;
  /** How much the patch LFO moves the cutoff, in octaves. */
  lfo?: number;
  /** Velocity to cutoff, in octaves at full velocity. Default 0. */
  vel?: number;
}

export interface Osc {
  /** Default "saw" for patches, "sine" for drums. */
  wave?: Wave;
  /** Transpose in semitones from the note. */
  semi?: number;
  /** Fine tune in cents. */
  cents?: number;
  /** Ignore the note and play this frequency (drums, fixed noise colour). */
  fixed?: number;
  /** Level. Default 1. */
  gain?: number;
  /** Pulse width for "square", 0..1. Default 0.5. 0.125 / 0.25 are the classic chip duties. */
  duty?: number;
  /** Pulse-width modulation as [rate Hz, depth 0..0.5]. */
  pwm?: [number, number];
  /** Unison voices (1..9). Default 1. */
  voices?: number;
  /** Unison spread in cents (total). Default 15. */
  detune?: number;
  /** Pitch envelope: start this many semitones above (or below if negative) and fall exponentially. [semitones, time constant s] */
  drop?: [number, number];
  /** FM: [modulator ratio, index, index decay s (0 = sustained)]. */
  fm?: [number, number, number?];
  /** Ring modulation with a sine at this ratio of the note frequency. */
  ring?: number;
  /** Hard sync: the oscillator is reset by a master running at the note frequency; `sync` is the slave ratio (> 1). */
  sync?: number;
  /** "modal": partial ratios. Default [1, 2.756, 5.404, 8.933] (free bar). */
  modes?: number[];
  /** "modal": decay time of the fundamental, in seconds. Default 1. Higher partials decay faster. */
  ring_t?: number;
  /** "pluck": damping 0.99..0.9999. Default 0.996. */
  damp?: number;
  /** "pluck": loop filter, 0.5 = warm string (default), up to 1 = bright and metallic. Darken with a filter. */
  blend?: number;
  /** "organ": harmonic levels for partials 1, 2, 3, ... Default [1, 0.5, 0.3, 0.2]. */
  harmonics?: number[];
  /** Per-oscillator envelope, multiplied with the patch envelope. Drums use this a lot. */
  env?: Env;
  /** Per-oscillator filter (before the patch filter). */
  filter?: Filter;
  /** Start delay within the note, seconds (flams, two-part claps). */
  at?: number;
  /** Saturation before the patch filter. */
  drive?: number;
}

export interface Lfo {
  /** Rate in Hz. Default 5. */
  rate?: number;
  /**
   * Tempo sync: the LFO period in beats (0.5 = 1/8 note, 0.25 = 1/16, 1/3 = 1/8 triplet). Overrides `rate`.
   * Synced LFOs run on the song clock, so wobbles and gates line up across notes.
   */
  sync?: number;
  /** Shape. Default "sine". "sh" = random sample & hold. */
  wave?: "sine" | "triangle" | "square" | "saw" | "sh";
  /** Seconds before the LFO fades in (delayed vibrato). */
  delay?: number;
  /** Depth on pitch, semitones. */
  pitch?: number;
  /** Depth on amplitude, 0..1 (tremolo). */
  amp?: number;
  /** Depth on pulse width, 0..0.5. */
  pwm?: number;
}

export interface Patch {
  /** Oscillators mixed together. */
  osc: Osc[];
  /** Amp envelope. */
  amp?: Env;
  /** Main filter. */
  filter?: Filter;
  /** Second filter in series (e.g. a high-pass to thin a pad). */
  filter2?: Filter;
  lfo?: Lfo;
  /** Portamento time in seconds for slides (mono tracks) and `glide` notes. */
  glide?: number;
  /** Ignore the gate: play the full envelope whatever the note length (drums, plucks). */
  oneShot?: boolean;
  /** Saturation after the filter (tanh). */
  drive?: number;
  /** Crush the voice to this many bits. */
  bits?: number;
  /** Output level. Default 1. */
  gain?: number;
  /** How strongly velocity changes the level, 0..1. Default 0.7. */
  velAmp?: number;
  /** Small random pitch/level drift per note, for analog/lofi feel, in cents. Default 0. */
  drift?: number;
  /** Mono/legato voice: notes marked `~` slide without retriggering. Default false. */
  mono?: boolean;
  /** Default note when none is given (drums), as a note name or MIDI number. Default "C4". */
  note?: string | number;
  /** Suggested default send levels when used in a song. */
  send?: { verb?: number; delay?: number };
}

/** One note to render. */
export interface NoteEvent {
  /** Start time in seconds. */
  t: number;
  /** Gate length in seconds. */
  dur: number;
  /** MIDI note number (may be fractional). */
  midi: number;
  /** Velocity 0..1. Default 0.8. */
  vel?: number;
  /** Slide (legato) into the next note on mono patches. */
  slide?: boolean;
}

export interface Track {
  /** Preset name or a Patch object. */
  patch: string | Patch;
  /**
   * Pattern text, one token per step (or per char for drum strings). One string loops; an array of strings
   * plays them in order (one per `bars` block, see `len`) and loops the list.
   *
   * Tokens: `C4` `Eb3` `F#2` notes, `60` MIDI numbers, `.` rest, `-` hold the previous note,
   * `C4+E4+G4` several notes, `A3:m7` chords (root:quality), `x` hit on the patch's default note.
   * Suffixes: `!` accent, `?` ghost (soft), `~` slide into the next note (mono patches), `*2` `*3` ratchet.
   * Drum strings without spaces work per character: `x...x..x` (`X` accent, `o` ghost).
   */
  notes: string | string[];
  /** Steps per beat for this track. Default: the song's. */
  div?: number;
  /** Transpose in semitones. */
  transpose?: number;
  /** Octave used by chords and notes written without octave. Default 4. */
  octave?: number;
  /** Level, 0..2. Default 1. */
  gain?: number;
  /** -1 (left) .. 1 (right). Default 0. */
  pan?: number;
  /** Reverb send 0..1. Default: patch.send.verb or 0. */
  verb?: number;
  /** Delay send 0..1. */
  delay?: number;
  /** Stereo chorus on the track: [rate Hz, depth ms, mix 0..1]. */
  chorus?: [number, number, number];
  /** Ducking from the song's sidechain source, 0..1. */
  duck?: number;
  /** Mute the track (handy when editing). */
  mute?: boolean;
  /** Gate length as a fraction of the step for notes not tied with `-`. Default 0.9. */
  gate?: number;
  /** Strum chords: seconds between chord notes. */
  strum?: number;
  /** Random timing (seconds) and velocity (0..1) humanisation. */
  human?: [number, number];
  /** Bars of silence before the track starts. */
  start?: number;
}

export interface Lofi {
  /** Tape wow depth in cents (slow pitch wobble). */
  wow?: number;
  /** Flutter depth in cents (fast wobble). */
  flutter?: number;
  /** Vinyl crackle amount 0..1. */
  crackle?: number;
  /** Hiss level 0..1. */
  hiss?: number;
  /** Low-pass "worn tape" tone in Hz. */
  tone?: number;
  /** Bit depth. */
  bits?: number;
  /** Sample-rate reduction in Hz. */
  rate?: number;
}

export interface Song {
  /** Beats per minute. Default 120. */
  bpm?: number;
  /** Steps per beat. Default 4 (16th notes). */
  div?: number;
  /** Swing 0..0.5: delays every second step by this fraction of a step. */
  swing?: number;
  /** Steps per bar block, used to cycle arrays of patterns. Default div * 4. */
  bar?: number;
  /** Length in bars. Default: the longest track. */
  bars?: number;
  /** Global transpose in semitones. */
  transpose?: number;
  tracks: Track[];
  /**
   * A style kit ("trap", "house", ...): tracks can then use `@kick`, `@bass`, `@chords` ... as patches, and
   * bpm, swing and effects default to the kit's. Resolved by the full "plinksynth" package, not by core.
   */
  kit?: string;
  /** Reverb: [size 0..1, damping 0..1]. Default [0.6, 0.5]. */
  verb?: [number, number];
  /** Ping-pong delay: [time in beats, feedback 0..0.95, tone Hz]. Default [0.75, 0.4, 3000]. */
  delay?: [number, number, number?];
  /** Sidechain: the trigger track and the release time in seconds. */
  sidechain?: {
    /** The trigger track: its index, or its patch name (the first track using it), e.g. "kick-909" or "@kick" with a kit. */
    track: number | string;
    release?: number;
  };
  /** Master tape/vinyl colour. */
  lofi?: Lofi;
  /** Master drive. */
  drive?: number;
  /** Master gain in dB before the limiter. Default 0. */
  gain?: number;
  /** Seconds of tail rendered after the last bar. Default 2 (0 when `loop`). */
  tail?: number;
  /** Render a seamless loop: effect tails wrap around to the start. */
  loop?: boolean;
}

export interface RenderOptions {
  /** Default 44100. */
  sampleRate?: number;
  /** Seed for noise and humanisation. Default 0. */
  seed?: number;
}

export interface Stereo {
  left: Float32Array;
  right: Float32Array;
  sampleRate: number;
}
