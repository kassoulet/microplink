/** Dev tool: render every preset and print length, peak, loudest 100 ms RMS and render time. */
import { renderNote } from "../src/core/song.ts";
import { RAW } from "../src/presets/index.ts";

const sr = 44100;
const db = (x: number) => (20 * Math.log10(Math.max(x, 1e-9))).toFixed(1);
for (const p of RAW) {
  const t0 = performance.now();
  const dur = p.cat == "pad" ? 2 : p.cat == "fx" ? 3 : 0.5;
  const x = renderNote(p.patch, undefined, dur, { sampleRate: sr });
  const ms = performance.now() - t0;
  let peak = 0, bad = 0;
  for (const v of x) { if (!Number.isFinite(v)) bad++; peak = Math.max(peak, Math.abs(v)); }
  const W = sr / 10; let best = 0;
  for (let i = 0; i + W <= x.length || i == 0; i += W / 2) {
    let s = 0; const e = Math.min(x.length, i + W);
    for (let j = i; j < e; j++) s += x[j] * x[j];
    best = Math.max(best, Math.sqrt(s / W));
    if (e == x.length) break;
  }
  console.log(`${p.name.padEnd(18)} ${(x.length / sr).toFixed(2).padStart(5)}s peak ${db(peak).padStart(6)} rms ${db(best).padStart(6)}  ${ms.toFixed(0).padStart(4)}ms${bad ? "  NaN!" : ""}`);
}
