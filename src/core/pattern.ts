/** Pattern text -> steps. See Track.notes in types.ts for the syntax. */
import { chordOf, midiOf } from "./dsp.ts";

export interface Step {
  /** MIDI notes started on this step (empty = rest). */
  notes: number[];
  /** Velocity 0..1. */
  vel: number;
  /** Slide into the next note (mono patches). */
  slide: boolean;
  /** Hits per step (ratchet / roll). */
  ratchet: number;
  /** This step continues the previous note. */
  hold: boolean;
}

const REST: Step = { notes: [], vel: 0, slide: false, ratchet: 1, hold: false };
const HOLD: Step = { ...REST, hold: true };
export const VEL = { normal: 0.8, accent: 1, ghost: 0.45 };

/** Parse one pattern string. `base` is the MIDI note used by `x` hits; `oct` the default octave. */
export function parsePattern(text: string, base: number, oct = 4): Step[] {
  const src = text.replace(/\|/g, " ").trim();
  if (!src) return [];
  // Drum-machine strings: one character per step (`x...x..x`). Several can be separated by spaces.
  const drum = (c: string): Step =>
    c == "." ? REST : c == "-" || c == "_" ? HOLD : { notes: [base], vel: c == "X" ? VEL.accent : c == "o" ? VEL.ghost : VEL.normal, slide: false, ratchet: 1, hold: false };
  return src.split(/\s+/).flatMap((tok) => (tok.length > 1 && /^[xXo.\-_]+$/.test(tok) ? [...tok].map(drum) : [token(tok, text, base, oct)]));
}

function token(tok: string, text: string, base: number, oct: number): Step {
  const m = /^(.*?)((?:[!?~]|\*\d+)*)$/.exec(tok)!,
    body = m[1],
    suf = m[2];
  if (body == "." || body == "") return REST;
  if (body == "-" || body == "_") return HOLD;
  const vel = suf.includes("!") ? VEL.accent : suf.includes("?") ? VEL.ghost : VEL.normal,
    ratchet = +(/\*(\d+)/.exec(suf)?.[1] ?? 1),
    notes: number[] = [];
  for (const part of body.split("+")) {
    if (part == "x" || part == "X" || part == "o") notes.push(base);
    else if (part.includes(":")) notes.push(...chordOf(part, oct));
    else {
      const n = midiOf(part, oct);
      if (Number.isNaN(n)) throw new Error(`microplink: can't read "${tok}" in pattern "${text}"`);
      notes.push(n);
    }
  }
  if (!notes.length) throw new Error(`microplink: unknown chord "${tok}" in pattern "${text}"`);
  const v = body == "X" ? VEL.accent : body == "o" ? VEL.ghost : vel;
  return { notes, vel: v, slide: suf.includes("~"), ratchet: Math.max(1, Math.min(16, ratchet)), hold: false };
}
