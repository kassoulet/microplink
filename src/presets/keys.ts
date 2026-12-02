import { def } from "./def.ts";

export default def("keys", {
  "keys-ep": ["Electric piano (FM tine), soft tremolo", "lofi jazz neosoul", {
    drift: 3,
    amp: { a: 0.002, d: 2.4, s: 0, r: 0.35, curve: 3 },
    osc: [
      { wave: "sine", fm: [1, 1.3, 0.9] },
      { wave: "sine", fm: [14, 1.5, 0.015], gain: 0.25, env: { d: 0.4, s: 0 } },
      { wave: "sine", semi: 12, gain: 0.1, env: { d: 1, s: 0 } },
    ],
    lfo: { rate: 4.5, amp: 0.18 },
    velAmp: 0.8,
  }],
  "keys-piano": ["Soft felt piano, warm", "lofi ambient", {
    drift: 2,
    amp: { a: 0.002, d: 2.2, s: 0, r: 0.4, curve: 4 },
    osc: [
      { wave: "triangle" },
      { wave: "sine", semi: 12, gain: 0.35, env: { d: 0.8, s: 0 } },
      { wave: "saw", cents: 4, gain: 0.25 },
      { wave: "noise", gain: 0.08, env: { d: 0.012, s: 0 }, filter: { type: "bp", freq: 1500, q: 1, kt: 1 } },
    ],
    filter: { freq: 900, q: 0.6, env: 1.6, d: 0.4, s: 0.2, kt: 0.8, vel: 1 },
    velAmp: 0.8,
  }],
  "keys-organ": ["Drawbar organ with a leslie-ish wobble", "house gospel lofi", {
    amp: { a: 0.005, d: 0.05, s: 1, r: 0.06 },
    osc: [{ wave: "organ", harmonics: [1, 0.85, 0.6, 0.15, 0.4, 0, 0, 0.3] }, { wave: "sine", semi: -12, gain: 0.4 }],
    lfo: { rate: 6.5, amp: 0.12, pitch: 0.04 },
    send: { verb: 0.2 },
  }],
  "keys-bell": ["FM bell, long ring", "ambient chill christmas", {
    oneShot: true,
    amp: { a: 0.001, d: 3, s: 0, curve: 3 },
    osc: [{ wave: "sine", fm: [3.5, 3, 1.5] }, { wave: "sine", semi: 24, cents: 10, gain: 0.15, env: { d: 0.8, s: 0 } }],
    send: { verb: 0.4 },
  }],
  "keys-marimba": ["Marimba: wooden bar", "lofi tropical", {
    oneShot: true,
    amp: { a: 0.001, d: 0.9, s: 0, curve: 2 },
    osc: [{ wave: "modal", modes: [1, 3.93, 9.24], ring_t: 0.55 }, { wave: "noise", gain: 0.1, env: { d: 0.008, s: 0 }, filter: { type: "bp", freq: 2000, kt: 1 } }],
  }],
  "keys-vibes": ["Vibraphone with motor tremolo", "jazz lofi", {
    oneShot: true,
    amp: { a: 0.001, d: 2.5, s: 0, curve: 2.5 },
    osc: [{ wave: "modal", modes: [1, 4, 10.7], ring_t: 2 }],
    lfo: { rate: 5, amp: 0.35 },
    send: { verb: 0.3 },
  }],
  "keys-musicbox": ["Music box: tiny metal comb", "lofi ambient lullaby", {
    oneShot: true,
    amp: { a: 0.001, d: 1.6, s: 0, curve: 3 },
    osc: [{ wave: "modal", modes: [1, 3.1, 5.9, 8.6], ring_t: 1.2 }, { wave: "sine", semi: 12, fm: [3, 1, 0.05], gain: 0.2, env: { d: 0.2, s: 0 } }],
    send: { verb: 0.35 },
  }],
  "keys-pluck": ["Plucked string (Karplus-Strong)", "lofi ambient chill", {
    oneShot: true,
    amp: { a: 0.001, d: 1.2, s: 0, curve: 2 },
    osc: [{ wave: "pluck", damp: 0.995, blend: 0.6 }],
    filter: { freq: 6000 },
  }],
  "keys-guitar": ["Nylon guitar-ish pluck, darker", "lofi bossa", {
    oneShot: true, drift: 3,
    amp: { a: 0.001, d: 1.8, s: 0, curve: 2 },
    osc: [{ wave: "pluck", damp: 0.997, blend: 0.5 }],
    filter: { freq: 2600, kt: 0.5 },
  }],
  "keys-stab": ["Techno/house chord stab, punchy", "techno house dub", {
    amp: { a: 0.002, d: 0.28, s: 0, r: 0.05, curve: 3 },
    osc: [{ wave: "saw", voices: 2, detune: 14 }, { wave: "square", duty: 0.45, gain: 0.6 }],
    filter: { freq: 700, q: 4, env: 2.5, d: 0.16, s: 0, kt: 0.4 },
    send: { verb: 0.25, delay: 0.3 },
  }],
  "keys-synth-pluck": ["Bright synth pluck for arps", "trance synthwave house", {
    amp: { a: 0.001, d: 0.35, s: 0, r: 0.05, curve: 3 },
    osc: [{ wave: "saw", voices: 3, detune: 16 }, { wave: "square", semi: 12, gain: 0.25 }],
    filter: { freq: 500, q: 2.5, env: 3.5, d: 0.12, s: 0, kt: 0.5 },
    send: { delay: 0.25 },
  }],
  "keys-chip-arp": ["Chip arpeggio pluck, 25 % pulse with fast decay", "chiptune", {
    amp: { a: 0.001, d: 0.18, s: 0.25, r: 0.02, curve: 1 },
    osc: [{ wave: "square", duty: 0.25 }],
  }],
});
