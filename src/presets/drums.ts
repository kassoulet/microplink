import { def } from "./def.ts";

// Kicks and toms follow the note (write `G1` instead of `x` to retune); snares, hats and claps use fixed pitches.
export default def("drums", {
  "kick-808": ["Long round 808 boom", "hiphop lofi trap", {
    note: "G1", oneShot: true,
    amp: { a: 0.001, d: 0.9, s: 0, curve: 2.2 },
    osc: [
      { wave: "sine", drop: [26, 0.035] },
      { wave: "noise", gain: 0.25, env: { a: 0.0005, d: 0.006, s: 0 }, filter: { type: "hp", freq: 2500 } },
    ],
    drive: 0.4,
  }],
  "kick-909": ["Punchy 909 kick with a click", "techno house", {
    note: "A1", oneShot: true,
    amp: { a: 0.001, d: 0.42, s: 0, curve: 2.5 },
    osc: [
      { wave: "sine", drop: [30, 0.028] },
      { wave: "triangle", drop: [36, 0.01], gain: 0.4, env: { d: 0.03, s: 0 } },
      { wave: "noise", gain: 0.45, env: { a: 0.0005, d: 0.01, s: 0 }, filter: { type: "lp", freq: 7000 } },
    ],
    drive: 1,
  }],
  "kick-techno": ["Hard distorted techno kick", "techno industrial", {
    note: "F1", oneShot: true,
    amp: { a: 0.001, d: 0.5, s: 0, curve: 2 },
    osc: [
      { wave: "sine", drop: [40, 0.022] },
      { wave: "noise", gain: 0.3, env: { a: 0.0005, d: 0.008, s: 0 }, filter: { type: "bp", freq: 3500, q: 1 } },
    ],
    drive: 3.5,
    filter: { freq: 2200, q: 0.9 },
  }],
  "kick-lofi": ["Soft dusty kick, rounded top", "lofi hiphop", {
    note: "A1", oneShot: true,
    amp: { a: 0.002, d: 0.38, s: 0, curve: 2.5 },
    osc: [
      { wave: "sine", drop: [18, 0.035] },
      { wave: "brown", gain: 0.5, env: { a: 0.001, d: 0.04, s: 0 } },
    ],
    filter: { freq: 900, q: 0.8 },
    drive: 0.6,
    bits: 10,
  }],
  "kick-chip": ["8-bit kick: falling NES triangle", "chiptune", {
    note: "C2", oneShot: true,
    amp: { a: 0.001, d: 0.16, s: 0, curve: 1.5 },
    osc: [{ wave: "nes", drop: [36, 0.03] }, { wave: "crunch", fixed: 2000, gain: 0.3, env: { d: 0.02, s: 0 } }],
  }],
  "snare-808": ["808 snare: two tones and snappy noise", "hiphop trap electro", {
    oneShot: true,
    amp: { a: 0.001, d: 0.25, s: 0 },
    osc: [
      { wave: "sine", fixed: 185, drop: [3, 0.02], gain: 0.7, env: { d: 0.12, s: 0 } },
      { wave: "sine", fixed: 330, gain: 0.4, env: { d: 0.08, s: 0 } },
      { wave: "noise", gain: 0.8, env: { d: 0.22, s: 0, curve: 3 }, filter: { type: "hp", freq: 1800 } },
    ],
  }],
  "snare-909": ["Bright 909 snare", "techno house", {
    oneShot: true,
    amp: { a: 0.001, d: 0.3, s: 0 },
    osc: [
      { wave: "triangle", fixed: 190, drop: [7, 0.015], gain: 0.8, env: { d: 0.1, s: 0 } },
      { wave: "triangle", fixed: 335, drop: [5, 0.015], gain: 0.4, env: { d: 0.07, s: 0 } },
      { wave: "noise", gain: 0.9, env: { d: 0.28, s: 0, curve: 4 }, filter: { type: "bp", freq: 5000, q: 0.5 } },
    ],
    drive: 0.5,
  }],
  "snare-lofi": ["Dusty boom-bap snare", "lofi hiphop", {
    oneShot: true,
    amp: { a: 0.001, d: 0.24, s: 0 },
    osc: [
      { wave: "sine", fixed: 210, drop: [4, 0.02], gain: 0.8, env: { d: 0.09, s: 0 } },
      { wave: "noise", gain: 0.9, env: { d: 0.22, s: 0, curve: 3.5 }, filter: { type: "bp", freq: 2200, q: 0.7 } },
    ],
    filter: { freq: 4500, q: 0.7 },
    drive: 0.8,
    bits: 9,
  }],
  "snare-chip": ["8-bit snare: crunchy noise", "chiptune", {
    oneShot: true,
    amp: { a: 0.001, d: 0.14, s: 0, curve: 1.6 },
    osc: [
      { wave: "crunch", fixed: 5500, drop: [12, 0.05] },
      { wave: "square", fixed: 220, drop: [12, 0.01], gain: 0.4, env: { d: 0.04, s: 0 } },
    ],
  }],
  "snare-rim": ["Rimshot / sidestick click", "lofi house latin", {
    oneShot: true,
    amp: { a: 0.0005, d: 0.06, s: 0, curve: 4 },
    osc: [
      { wave: "triangle", fixed: 1700, gain: 0.6 },
      { wave: "square", fixed: 480, gain: 0.5, filter: { type: "bp", freq: 900, q: 2 } },
    ],
    filter: { type: "hp", freq: 300 },
  }],
  clap: ["Hand clap: three quick bursts and a tail", "house techno disco", {
    oneShot: true,
    amp: { a: 0.0005, d: 0.25, s: 0, curve: 1 },
    osc: [
      { wave: "noise", env: { a: 0.0005, d: 0.01, s: 0, curve: 1.5 } },
      { wave: "noise", at: 0.011, env: { a: 0.0005, d: 0.01, s: 0, curve: 1.5 } },
      { wave: "noise", at: 0.022, env: { a: 0.0005, d: 0.01, s: 0, curve: 1.5 } },
      { wave: "noise", at: 0.033, gain: 0.7, env: { a: 0.001, d: 0.2, s: 0, curve: 4 } },
    ],
    filter: { type: "bp", freq: 1200, q: 1.4 },
  }],
  "hat-closed": ["Closed hi-hat (808 metal)", "techno house hiphop", {
    oneShot: true,
    amp: { a: 0.0005, d: 0.05, s: 0, curve: 4 },
    osc: [{ wave: "metal", fixed: 400 }, { wave: "noise", gain: 0.3 }],
    filter: { type: "hp", freq: 7500, q: 0.8 },
  }],
  "hat-open": ["Open hi-hat", "techno house disco", {
    oneShot: true,
    amp: { a: 0.001, d: 0.38, s: 0, curve: 3 },
    osc: [{ wave: "metal", fixed: 400 }, { wave: "noise", gain: 0.3 }],
    filter: { type: "hp", freq: 7000, q: 0.8 },
  }],
  "hat-lofi": ["Soft tick hat, rolled-off top", "lofi hiphop", {
    oneShot: true,
    amp: { a: 0.001, d: 0.045, s: 0, curve: 3 },
    osc: [{ wave: "noise" }, { wave: "metal", fixed: 380, gain: 0.5 }],
    filter: { type: "bp", freq: 6500, q: 0.9 },
    filter2: { freq: 9000 },
    bits: 10,
  }],
  "hat-chip": ["8-bit hat: short high noise", "chiptune", {
    oneShot: true,
    amp: { a: 0.0005, d: 0.045, s: 0, curve: 2 },
    osc: [{ wave: "crunch", fixed: 15000 }],
    filter: { type: "hp", freq: 5000 },
  }],
  shaker: ["Shaker", "lofi latin house", {
    oneShot: true,
    amp: { a: 0.018, d: 0.07, s: 0, curve: 2 },
    osc: [{ wave: "noise" }],
    filter: { type: "bp", freq: 7000, q: 1.2 },
  }],
  ride: ["Ride cymbal: ping and wash", "jazz lofi house", {
    oneShot: true,
    amp: { a: 0.001, d: 1.6, s: 0, curve: 3 },
    osc: [
      { wave: "metal", fixed: 560, gain: 0.8 },
      { wave: "modal", fixed: 3200, modes: [1, 1.41, 2.32], ring_t: 0.6, gain: 0.3 },
    ],
    filter: { type: "hp", freq: 4000, q: 0.7 },
  }],
  crash: ["Crash cymbal", "rock techno transition", {
    oneShot: true,
    amp: { a: 0.002, d: 2.2, s: 0, curve: 3 },
    osc: [{ wave: "metal", fixed: 470, gain: 0.6 }, { wave: "noise", gain: 0.7 }],
    filter: { type: "hp", freq: 4500, q: 0.6, env: 1, d: 0.5, s: 0 },
  }],
  "tom-low": ["Low tom (808-style, tunable)", "electro hiphop", {
    note: "D2", oneShot: true,
    amp: { a: 0.001, d: 0.5, s: 0, curve: 2.5 },
    osc: [{ wave: "sine", drop: [7, 0.05] }, { wave: "noise", gain: 0.15, env: { d: 0.02, s: 0 }, filter: { freq: 2000 } }],
  }],
  "tom-mid": ["Mid tom", "electro hiphop", {
    note: "A2", oneShot: true,
    amp: { a: 0.001, d: 0.4, s: 0, curve: 2.5 },
    osc: [{ wave: "sine", drop: [7, 0.05] }, { wave: "noise", gain: 0.15, env: { d: 0.02, s: 0 }, filter: { freq: 2500 } }],
  }],
  "tom-high": ["High tom", "electro hiphop", {
    note: "E3", oneShot: true,
    amp: { a: 0.001, d: 0.32, s: 0, curve: 2.5 },
    osc: [{ wave: "sine", drop: [7, 0.05] }, { wave: "noise", gain: 0.15, env: { d: 0.02, s: 0 }, filter: { freq: 3000 } }],
  }],
  cowbell: ["808 cowbell", "disco electro", {
    oneShot: true,
    amp: { a: 0.001, d: 0.35, s: 0, curve: 4 },
    osc: [{ wave: "square", fixed: 540 }, { wave: "square", fixed: 800 }],
    filter: { type: "bp", freq: 1000, q: 1.6 },
  }],
  clave: ["Clave / woodblock click", "latin lofi", {
    oneShot: true,
    amp: { a: 0.0005, d: 0.08, s: 0, curve: 3 },
    osc: [{ wave: "modal", fixed: 2500, modes: [1, 2.57, 4.9], ring_t: 0.08 }],
  }],
  conga: ["Conga / hand drum (tunable)", "latin house", {
    note: "D4", oneShot: true,
    amp: { a: 0.001, d: 0.3, s: 0, curve: 3 },
    osc: [{ wave: "sine", drop: [5, 0.015] }, { wave: "sine", semi: 19, gain: 0.15, env: { d: 0.05, s: 0 } }],
  }],
  "noise-chip": ["8-bit noise channel hit (tunable: higher note = brighter)", "chiptune", {
    note: "C6", oneShot: true,
    amp: { a: 0.0005, d: 0.25, s: 0, curve: 2 },
    osc: [{ wave: "crunch", semi: 24 }],
  }],
  // ---- dance
  "hat-shuffle": ["House hat: a touch longer and brighter, for shuffled offbeats", "house disco", {
    oneShot: true,
    amp: { a: 0.001, d: 0.09, s: 0, curve: 3.5 },
    osc: [{ wave: "metal", fixed: 430 }, { wave: "noise", gain: 0.4 }],
    filter: { type: "hp", freq: 8000, q: 0.9 },
  }],
  "kick-dnb": ["Tight drum & bass kick, short and punchy", "dnb breakbeat", {
    note: "C2", oneShot: true,
    amp: { a: 0.001, d: 0.26, s: 0, curve: 2.5 },
    osc: [
      { wave: "sine", drop: [30, 0.018] },
      { wave: "noise", gain: 0.5, env: { a: 0.0005, d: 0.006, s: 0 }, filter: { type: "bp", freq: 4000, q: 0.8 } },
    ],
    drive: 1.5,
  }],
  "snare-dnb": ["Cracky drum & bass snare with a tight body", "dnb breakbeat jungle", {
    oneShot: true,
    amp: { a: 0.0005, d: 0.2, s: 0 },
    osc: [
      { wave: "triangle", fixed: 230, drop: [12, 0.01], gain: 0.9, env: { d: 0.07, s: 0 } },
      { wave: "noise", env: { d: 0.18, s: 0, curve: 4 }, filter: { type: "bp", freq: 3500, q: 0.7 } },
    ],
    filter: { type: "hp", freq: 180 },
    drive: 1.2,
  }],
  "snare-ghost": ["Ghost snare: soft short taps between the backbeats", "dnb funk jazz", {
    oneShot: true,
    amp: { a: 0.001, d: 0.07, s: 0, curve: 3 },
    osc: [{ wave: "noise", filter: { type: "bp", freq: 3000, q: 0.8 } }, { wave: "triangle", fixed: 220, gain: 0.5, env: { d: 0.03, s: 0 } }],
  }],
  // ---- hip-hop
  "hat-trap": ["Crisp trap hat, made for rolls (x*3, x*4)", "trap phonk drill", {
    oneShot: true,
    amp: { a: 0.0005, d: 0.035, s: 0, curve: 5 },
    osc: [{ wave: "metal", fixed: 460 }, { wave: "noise", gain: 0.25 }],
    filter: { type: "hp", freq: 8500, q: 1 },
  }],
  "snare-trap": ["Trap snare: clap-layered crack with a short tail", "trap phonk", {
    oneShot: true,
    amp: { a: 0.0005, d: 0.3, s: 0, curve: 1.5 },
    osc: [
      { wave: "triangle", fixed: 200, drop: [7, 0.015], gain: 0.7, env: { d: 0.09, s: 0 } },
      { wave: "noise", env: { a: 0.0005, d: 0.01, s: 0 }, filter: { type: "bp", freq: 1800, q: 1.2 } },
      { wave: "noise", at: 0.009, env: { a: 0.0005, d: 0.01, s: 0 }, filter: { type: "bp", freq: 1800, q: 1.2 } },
      { wave: "noise", at: 0.018, gain: 0.9, env: { a: 0.001, d: 0.25, s: 0, curve: 4 }, filter: { type: "bp", freq: 2200, q: 0.7 } },
    ],
    drive: 0.6,
  }],
  "cowbell-phonk": ["Distorted 808 cowbell, tunable: Memphis/phonk melodies", "phonk memphis", {
    note: "C#5", oneShot: true,
    amp: { a: 0.001, d: 0.45, s: 0, curve: 3 },
    osc: [{ wave: "square" }, { wave: "square", semi: 6.8 }],
    filter: { type: "bp", freq: 480, q: 1.5, kt: 1 },
    drive: 3,
  }],
  // ---- retro
  "snare-gated": ["80s gated-reverb snare: huge, then cut", "synthpop 80s vaporwave", {
    oneShot: true,
    amp: { a: 0.001, d: 0.34, s: 0, curve: 0.35 },
    osc: [
      { wave: "triangle", fixed: 190, drop: [7, 0.015], gain: 0.8, env: { d: 0.1, s: 0 } },
      { wave: "noise", env: { d: 0.15, s: 0, curve: 3 }, filter: { type: "bp", freq: 4000, q: 0.6 } },
      // The "room": a dense noise body held flat, cut by the gate (the amp curve).
      { wave: "pink", gain: 0.9, env: { a: 0.006, d: 0.34, s: 0, curve: 0.4 }, filter: { type: "bp", freq: 1600, q: 0.5 } },
    ],
  }],
  "hat-disco": ["Disco open hat: sizzling offbeat", "disco funk house", {
    oneShot: true,
    amp: { a: 0.002, d: 0.2, s: 0, curve: 2.5 },
    osc: [{ wave: "metal", fixed: 410 }, { wave: "noise", gain: 0.5 }],
    filter: { type: "hp", freq: 7000, q: 0.7 },
  }],
  // ---- acoustic / soundtrack
  "snare-brush": ["Brush on snare: soft swish", "jazz bossa", {
    oneShot: true,
    amp: { a: 0.015, d: 0.25, s: 0, curve: 2 },
    osc: [{ wave: "noise", filter: { type: "bp", freq: 4500, q: 0.6 } }, { wave: "triangle", fixed: 210, gain: 0.25, env: { d: 0.04, s: 0 } }],
  }],
  "kick-jazz": ["Soft round jazz kick (feathered)", "jazz bossa", {
    note: "A1", oneShot: true,
    amp: { a: 0.002, d: 0.3, s: 0, curve: 2.5 },
    osc: [{ wave: "sine", drop: [8, 0.03] }, { wave: "noise", gain: 0.1, env: { d: 0.02, s: 0 }, filter: { freq: 600 } }],
    filter: { freq: 700 },
  }],
  timpani: ["Timpani: tuned orchestral drum (write notes to tune)", "cinematic orchestral game", {
    note: "D2", oneShot: true,
    amp: { a: 0.002, d: 2, s: 0, curve: 3 },
    osc: [
      { wave: "modal", modes: [1, 1.5, 1.99, 2.44, 2.98], ring_t: 1.6, drop: [1, 0.08] },
      { wave: "brown", gain: 0.6, env: { d: 0.15, s: 0 }, filter: { freq: 500 } },
    ],
    send: { verb: 0.4 },
  }],
  "snare-march": ["Marching snare: crisp rattle for rolls and fills", "orchestral game cinematic", {
    oneShot: true,
    amp: { a: 0.0005, d: 0.2, s: 0, curve: 2.5 },
    osc: [
      { wave: "triangle", fixed: 240, drop: [5, 0.01], gain: 0.6, env: { d: 0.06, s: 0 } },
      { wave: "noise", env: { d: 0.19, s: 0, curve: 3 }, filter: { type: "bp", freq: 5500, q: 0.6 } },
    ],
    send: { verb: 0.2 },
  }],
});
