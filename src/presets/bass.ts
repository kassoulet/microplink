import { def } from "./def.ts";

export default def("bass", {
  "bass-sub": ["Clean sub sine, felt more than heard", "techno lofi trap ambient", {
    note: "C2",
    amp: { a: 0.006, d: 0.1, s: 1, r: 0.08 },
    osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.12 }],
    drive: 0.3,
  }],
  "bass-acid": ["303-style acid: resonant squelch, slides with ~, accents with !", "techno acid", {
    note: "C2", mono: true, glide: 0.07,
    amp: { a: 0.002, d: 0.1, s: 1, r: 0.03 },
    osc: [{ wave: "saw" }],
    filter: { freq: 260, q: 11, env: 3.6, a: 0.002, d: 0.22, s: 0, kt: 0.4, vel: 1.6 },
    drive: 1.2,
  }],
  "bass-acid-square": ["303 square-wave acid, hollower", "techno acid", {
    note: "C2", mono: true, glide: 0.07,
    amp: { a: 0.002, d: 0.1, s: 1, r: 0.03 },
    osc: [{ wave: "square" }],
    filter: { freq: 220, q: 10, env: 3.4, a: 0.002, d: 0.25, s: 0, kt: 0.4, vel: 1.6 },
    drive: 1,
  }],
  "bass-reese": ["Reese: detuned saws beating, dark", "dnb techno dubstep", {
    note: "C2",
    amp: { a: 0.01, d: 0.1, s: 1, r: 0.15 },
    osc: [{ wave: "saw", voices: 3, detune: 30 }, { wave: "saw", cents: 9, voices: 2, detune: 18 }, { wave: "sine", semi: -12, gain: 0.5 }],
    filter: { freq: 650, q: 1.4, lfo: 0.6 },
    lfo: { rate: 0.3, wave: "triangle" },
    drive: 0.5,
  }],
  "bass-fm": ["FM bass: woody attack, solid body", "house techno synthwave", {
    note: "C2",
    amp: { a: 0.002, d: 0.35, s: 0.55, r: 0.08 },
    osc: [{ wave: "sine", fm: [1, 3.2, 0.12] }, { wave: "sine", gain: 0.6 }],
    drive: 0.4,
  }],
  "bass-chip": ["NES triangle bass", "chiptune", {
    note: "C3",
    amp: { a: 0.001, d: 0.05, s: 1, r: 0.01, curve: 1 },
    osc: [{ wave: "nes" }],
  }],
  "bass-chip-pulse": ["Game Boy pulse bass, 25 % duty", "chiptune", {
    note: "C3",
    amp: { a: 0.001, d: 0.1, s: 0.7, r: 0.02, curve: 1 },
    osc: [{ wave: "square", duty: 0.25 }],
    filter: { freq: 5000 },
  }],
  "bass-pluck": ["Plucky filtered saw, short", "house synthwave lofi", {
    note: "C2",
    amp: { a: 0.002, d: 0.35, s: 0, r: 0.05 },
    osc: [{ wave: "saw" }, { wave: "square", semi: -12, gain: 0.5 }],
    filter: { freq: 300, q: 3, env: 3, d: 0.15, s: 0, kt: 0.5 },
  }],
  "bass-808": ["Long 808 bass with pitch punch: tune it with notes", "trap hiphop lofi", {
    note: "C2",
    amp: { a: 0.002, d: 1.2, s: 0.35, r: 0.15, curve: 2 },
    osc: [{ wave: "sine", drop: [12, 0.03] }, { wave: "triangle", gain: 0.15 }],
    drive: 1.8,
  }],
  "bass-lofi": ["Round upright-ish lofi bass, slightly wobbly", "lofi jazz", {
    note: "C2", drift: 8,
    amp: { a: 0.004, d: 0.6, s: 0.3, r: 0.1 },
    osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.6 }, { wave: "saw", gain: 0.15 }],
    filter: { freq: 450, q: 1, env: 1.2, d: 0.08, s: 0 },
  }],
  "bass-wobble": ["Wobble bass: LFO on a resonant filter", "dubstep", {
    note: "C2",
    amp: { a: 0.005, d: 0.1, s: 1, r: 0.06 },
    osc: [{ wave: "saw", voices: 3, detune: 20 }, { wave: "square", semi: -12, gain: 0.6 }],
    filter: { freq: 500, q: 5, lfo: 2.2 },
    lfo: { rate: 3, wave: "sine" },
    drive: 1.5,
  }],
  "bass-synthwave": ["Fat 80s saw bass, filter pluck", "synthwave", {
    note: "C2",
    amp: { a: 0.002, d: 0.2, s: 0.7, r: 0.06 },
    osc: [{ wave: "saw", voices: 2, detune: 12 }, { wave: "square", semi: -12, gain: 0.5 }],
    filter: { freq: 380, q: 2, env: 2.2, d: 0.18, s: 0.15, kt: 0.5 },
  }],
});
