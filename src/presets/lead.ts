import { def } from "./def.ts";

export default def("lead", {
  "lead-square": ["Chip square lead with delayed vibrato", "chiptune", {
    amp: { a: 0.002, d: 0.15, s: 0.75, r: 0.04, curve: 1 },
    osc: [{ wave: "square", duty: 0.5 }],
    lfo: { rate: 6, pitch: 0.18, delay: 0.25 },
  }],
  "lead-pulse": ["Thin 12.5 % pulse, the NES melody sound", "chiptune", {
    amp: { a: 0.002, d: 0.2, s: 0.7, r: 0.04, curve: 1 },
    osc: [{ wave: "square", duty: 0.125 }],
    lfo: { rate: 5.5, pitch: 0.15, delay: 0.3 },
  }],
  "lead-pulse-25": ["25 % pulse, Game Boy melody", "chiptune", {
    amp: { a: 0.002, d: 0.25, s: 0.6, r: 0.04, curve: 1 },
    osc: [{ wave: "square", duty: 0.25 }],
    lfo: { rate: 5.5, pitch: 0.12, delay: 0.3 },
  }],
  "lead-pwm": ["Sweeping pulse width, chorus-y chip lead", "chiptune synthwave", {
    amp: { a: 0.005, d: 0.2, s: 0.8, r: 0.08 },
    osc: [{ wave: "square", pwm: [0.8, 0.3] }],
    filter: { freq: 5000 },
  }],
  "lead-saw": ["Classic analog saw lead", "synthwave trance techno", {
    glide: 0.04,
    amp: { a: 0.005, d: 0.3, s: 0.8, r: 0.12 },
    osc: [{ wave: "saw", cents: -7 }, { wave: "saw", cents: 7 }, { wave: "square", semi: -12, gain: 0.35 }],
    filter: { freq: 1800, q: 1.8, env: 1.6, d: 0.25, s: 0.4, kt: 0.6 },
    lfo: { rate: 5.5, pitch: 0.15, delay: 0.35 },
    send: { delay: 0.2 },
  }],
  "lead-supersaw": ["Supersaw: seven detuned saws, huge", "trance edm synthwave", {
    amp: { a: 0.01, d: 0.3, s: 0.85, r: 0.25 },
    osc: [{ wave: "saw", voices: 7, detune: 38 }, { wave: "saw", semi: 12, voices: 5, detune: 30, gain: 0.35 }],
    filter: { freq: 5500, q: 0.8 },
    filter2: { type: "hp", freq: 180 },
    send: { verb: 0.25, delay: 0.15 },
  }],
  "lead-sync": ["Hard-sync lead, bright and nasal", "synthwave electro", {
    amp: { a: 0.003, d: 0.25, s: 0.8, r: 0.1 },
    osc: [{ wave: "saw", sync: 2.4 }, { wave: "saw", gain: 0.4 }],
    filter: { freq: 3500, q: 1.2, env: 1, d: 0.3, s: 0.3 },
    lfo: { rate: 5, pitch: 0.12, delay: 0.3 },
  }],
  "lead-whistle": ["Soft sine whistle / flute, breathy", "lofi ambient", {
    amp: { a: 0.04, d: 0.2, s: 0.85, r: 0.15 },
    osc: [{ wave: "sine" }, { wave: "triangle", semi: 12, gain: 0.08 }, { wave: "noise", gain: 0.06, filter: { type: "bp", freq: 2000, q: 1.5, kt: 1 } }],
    lfo: { rate: 5, pitch: 0.2, delay: 0.3 },
    send: { verb: 0.3 },
  }],
  "lead-fm": ["FM lead, bright and glassy", "synthwave house", {
    amp: { a: 0.003, d: 0.4, s: 0.6, r: 0.15 },
    osc: [{ wave: "sine", fm: [2, 2.5, 0.4] }, { wave: "sine", semi: 12, fm: [1, 1, 0], gain: 0.3 }],
    lfo: { rate: 5.5, pitch: 0.12, delay: 0.3 },
  }],
  "lead-acid-sq": ["Resonant square lead with a squelch", "techno acid", {
    glide: 0.05, mono: true,
    amp: { a: 0.002, d: 0.2, s: 0.7, r: 0.05 },
    osc: [{ wave: "square", duty: 0.4 }],
    filter: { freq: 600, q: 7, env: 2.5, d: 0.2, s: 0.2, vel: 1 },
    drive: 0.8,
  }],
  "lead-brass": ["80s synth brass: filter swells on each note", "synthpop 80s synthwave", {
    amp: { a: 0.03, d: 0.2, s: 0.85, r: 0.12 },
    osc: [{ wave: "saw", cents: -6 }, { wave: "saw", cents: 6 }],
    filter: { freq: 500, q: 1, env: 2, a: 0.06, d: 0.3, s: 0.6, kt: 0.5 },
    lfo: { rate: 5, pitch: 0.1, delay: 0.4 },
  }],
  "brass-section": ["Brass section: slow-blooming ensemble, heroic", "cinematic orchestral game", {
    amp: { a: 0.06, d: 0.3, s: 0.9, r: 0.2 },
    osc: [{ wave: "saw", voices: 3, detune: 18 }, { wave: "saw", semi: -12, voices: 2, detune: 12, gain: 0.5 }],
    filter: { freq: 450, q: 0.9, env: 2.2, a: 0.12, d: 0.4, s: 0.5, kt: 0.5, vel: 0.8 },
    lfo: { rate: 5, pitch: 0.08, delay: 0.5 },
    send: { verb: 0.3 },
  }],
});
