import { def } from "./def.ts";

// Transitions: hold them over bars (`x - - - - - - -`), they scale with the note length.
export default def("fx", {
  riser: ["Noise riser: sweeps up while held", "edm techno transition", {
    amp: { a: 3, d: 0.1, s: 1, r: 0.1, curve: 1 },
    osc: [{ wave: "noise", filter: { type: "bp", freq: 250, q: 3, env: 5.5, a: 3.5, d: 0.1, s: 1 } }, { wave: "saw", voices: 3, detune: 30, gain: 0.15, drop: [-24, 1.4] }],
    send: { verb: 0.4 },
  }],
  downlifter: ["Downlifter: falling filtered noise", "edm techno transition", {
    note: "C2", oneShot: true,
    amp: { a: 0.01, d: 2.5, s: 0, curve: 1.5 },
    osc: [{ wave: "noise", filter: { type: "bp", freq: 5000, q: 2, env: -5, d: 2.5, s: 0 } }, { wave: "sine", drop: [24, 0.8], gain: 0.4 }],
    send: { verb: 0.5 },
  }],
  impact: ["Cinematic impact: boom and debris", "cinematic transition", {
    note: "C1", oneShot: true,
    amp: { a: 0.001, d: 2.5, s: 0, curve: 3 },
    osc: [{ wave: "sine", drop: [24, 0.08] }, { wave: "brown", gain: 0.8, filter: { freq: 900 } }, { wave: "noise", gain: 0.3, env: { d: 0.4, s: 0 }, filter: { type: "bp", freq: 2000 } }],
    drive: 1.5,
    send: { verb: 0.6 },
  }],
  "laser-zap": ["Chip laser zap: falling square", "chiptune", {
    note: "C3", oneShot: true,
    amp: { a: 0.001, d: 0.2, s: 0, curve: 1.5 },
    osc: [{ wave: "square", duty: 0.25, drop: [36, 0.06] }],
  }],
  "sweep-chip": ["Chip power-up sweep", "chiptune", {
    note: "C4", oneShot: true,
    amp: { a: 0.001, d: 0.5, s: 0, curve: 1 },
    osc: [{ wave: "square", duty: 0.5, drop: [-24, 0.25] }],
    lfo: { rate: 18, pitch: 2, wave: "square" },
  }],
});
