import { def } from "./def.ts";

// Pads sound best long (hold notes with `-`), with a little reverb and chorus on the track.
export default def("pad", {
  "pad-warm": ["Warm analog pad: detuned saws, slow filter", "ambient lofi synthwave", {
    amp: { a: 0.7, d: 1, s: 0.85, r: 1.4, curve: 2 },
    osc: [{ wave: "saw", voices: 5, detune: 22 }, { wave: "saw", semi: -12, voices: 3, detune: 14, gain: 0.5 }],
    filter: { freq: 900, q: 0.9, env: 1, a: 1.2, d: 1.5, s: 0.4, kt: 0.3, lfo: 0.3 },
    lfo: { rate: 0.2, wave: "triangle" },
    send: { verb: 0.4 },
  }],
  "pad-strings": ["String ensemble: bright, slow bow", "ambient synthwave cinematic", {
    amp: { a: 0.45, d: 0.5, s: 0.9, r: 0.9, curve: 2 },
    osc: [{ wave: "saw", voices: 7, detune: 28 }, { wave: "square", duty: 0.3, voices: 3, detune: 16, semi: 12, gain: 0.25 }],
    filter: { freq: 3200, q: 0.7, kt: 0.4 },
    filter2: { type: "hp", freq: 250 },
    lfo: { rate: 5, pitch: 0.06, delay: 0.5 },
    send: { verb: 0.45 },
  }],
  "pad-glass": ["Glassy FM pad, shimmering", "ambient chill", {
    amp: { a: 1, d: 1.5, s: 0.8, r: 2, curve: 2 },
    osc: [{ wave: "sine", fm: [3.5, 1.4, 0] }, { wave: "triangle", semi: 12, cents: 6, gain: 0.25 }, { wave: "sine", semi: 19, gain: 0.08 }],
    lfo: { rate: 3.5, amp: 0.2 },
    send: { verb: 0.55, delay: 0.15 },
  }],
  "pad-choir": ["Synthetic 'aah' choir: formant-filtered saws", "ambient cinematic", {
    amp: { a: 0.6, d: 0.5, s: 0.9, r: 1.2, curve: 2 },
    osc: [
      { wave: "saw", voices: 4, detune: 18, filter: { type: "bp", freq: 750, q: 5 } },
      { wave: "saw", voices: 4, detune: 18, filter: { type: "bp", freq: 1150, q: 6 }, gain: 0.7 },
      { wave: "saw", voices: 3, detune: 18, filter: { type: "bp", freq: 2500, q: 7 }, gain: 0.4 },
    ],
    lfo: { rate: 5, pitch: 0.1, delay: 0.6 },
    send: { verb: 0.55 },
  }],
  "pad-dark": ["Dark evolving pad, slow filter sweep", "ambient techno dub", {
    amp: { a: 1.5, d: 1, s: 0.9, r: 2, curve: 2 },
    osc: [{ wave: "saw", voices: 4, detune: 16 }, { wave: "square", semi: -12, voices: 2, detune: 10, gain: 0.5 }],
    filter: { freq: 380, q: 3.5, lfo: 1.3 },
    lfo: { rate: 0.12, wave: "triangle" },
    send: { verb: 0.5, delay: 0.2 },
  }],
  "pad-chip": ["Chip pad: wide PWM square", "chiptune", {
    amp: { a: 0.25, d: 0.4, s: 0.8, r: 0.4, curve: 1.5 },
    osc: [{ wave: "square", pwm: [0.4, 0.3] }, { wave: "square", cents: 8, pwm: [0.53, 0.3] }],
    filter: { freq: 2600 },
  }],
  "pad-lofi": ["Wobbly tape pad, muffled", "lofi", {
    drift: 14,
    amp: { a: 0.35, d: 1, s: 0.8, r: 0.9, curve: 2 },
    osc: [{ wave: "triangle", voices: 3, detune: 14 }, { wave: "saw", voices: 3, detune: 20, gain: 0.35 }],
    filter: { freq: 1100, q: 0.7 },
    lfo: { rate: 0.6, pitch: 0.12, wave: "sine" },
    send: { verb: 0.35 },
  }],
  "pad-air": ["Airy breath pad: filtered noise on the note", "ambient", {
    amp: { a: 1.2, d: 1, s: 0.9, r: 1.8, curve: 2 },
    osc: [
      { wave: "noise", filter: { type: "bp", freq: 261.6, q: 30, kt: 1 }, gain: 4 },
      { wave: "noise", filter: { type: "bp", freq: 523.3, q: 30, kt: 1 }, gain: 2.5 },
      { wave: "sine", gain: 0.15 },
    ],
    send: { verb: 0.6 },
  }],
  "pad-gated": ["Trance gate: a supersaw pad chopped in 1/16 notes (tempo-synced)", "trance edm", {
    amp: { a: 0.01, d: 0.1, s: 1, r: 0.15 },
    osc: [{ wave: "saw", voices: 5, detune: 25 }, { wave: "saw", semi: 12, voices: 3, detune: 20, gain: 0.4 }],
    filter: { freq: 4000, q: 0.8 },
    lfo: { sync: 0.25, wave: "square", amp: 1 },
    send: { delay: 0.2, verb: 0.2 },
  }],
  "strings-legato": ["Legato string section: warm, slow bow, orchestral", "cinematic orchestral game", {
    amp: { a: 0.25, d: 0.5, s: 0.9, r: 0.6, curve: 2 },
    osc: [{ wave: "saw", voices: 7, detune: 22 }],
    filter: { freq: 2500, q: 0.7, kt: 0.3 },
    filter2: { type: "hp", freq: 200 },
    lfo: { rate: 5, pitch: 0.08, delay: 0.4 },
    send: { verb: 0.4 },
  }],
});
