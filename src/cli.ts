#!/usr/bin/env node
/** microplink CLI: list presets, render notes and songs to WAV, export a whole sample pack. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CATEGORIES, DEMOS, KITS, PRESETS, patch, renderNote, renderSong, song, songLength, wav, withKit } from "./index.ts";
import type { Patch, Song } from "./core/types.ts";

const HELP = `microplink: music as code

  microplink list [category]                 presets (drums, bass, lead, pad, keys, fx)
  microplink demos                           demo songs
  microplink kits [name]                     style kits: which preset plays each @role
  microplink note <preset|file.json> [note]  render one note        -o out.wav  --dur 0.5  --vel 0.8
  microplink song <demo|file.json>           render a song          -o out.wav  --loop  --seed 0
  microplink export <dir>                    every preset (C notes) and demo as WAV files

  options: --rate 44100 (sample rate)

  examples:
    microplink note bass-acid C2 --dur 0.3 -o acid.wav
    microplink song lofi -o lofi.wav
    microplink song my-song.json --loop -o loop.wav
`;

const args = process.argv.slice(2),
  flags: Record<string, string | boolean> = {},
  pos: string[] = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a == "-o") flags.o = args[++i];
  else if (a.startsWith("--")) {
    const k = a.slice(2);
    if (k == "loop" || k == "help") flags[k] = true;
    else flags[k] = args[++i];
  } else pos.push(a);
}
const rate = +(flags.rate || 44100),
  fail = (m: string): never => {
    console.error(`microplink: ${m}`);
    process.exit(1);
  };

const loadJson = <T,>(f: string): T => {
  if (!existsSync(f)) fail(`no such file: ${f}`);
  try {
    return JSON.parse(readFileSync(f, "utf8"));
  } catch (e: any) {
    return fail(`${f} is not valid JSON: ${e.message}`);
  }
};
const patchArg = (a: string): Patch => (a.endsWith(".json") ? loadJson<Patch>(a) : patch(a));
const songArg = (a: string): Song => (a.endsWith(".json") ? loadJson<Song>(a) : song(a));
const save = (file: string, data: Uint8Array) => {
  writeFileSync(file, data);
  console.log(`wrote ${file} (${(data.length / 1024).toFixed(0)} kB)`);
};

try {
  const [cmd, a, b] = pos;
  if (!cmd || flags.help) console.log(HELP);
  else if (cmd == "list") {
    for (const [cat, title] of Object.entries(CATEGORIES)) {
      if (a && a != cat) continue;
      console.log(`\n${title}`);
      for (const p of PRESETS.filter((p) => p.cat == cat)) console.log(`  ${p.name.padEnd(18)} ${p.desc}  [${p.tags.join(" ")}]`);
    }
  } else if (cmd == "demos") {
    for (const d of DEMOS) console.log(`  ${d.name.padEnd(12)} ${String(withKit(d.song).bpm ?? 120).padStart(3)} bpm  ${songLength(d.song).toFixed(1).padStart(5)} s  ${d.desc}`);
  } else if (cmd == "kits") {
    for (const k of KITS) {
      if (a && a != k.name) continue;
      console.log(`\n${k.name}  (${k.bpm} bpm${k.swing ? `, swing ${k.swing}` : ""})  ${k.desc}`);
      console.log("  " + Object.entries(k.roles).map(([r, p]) => `@${r}=${p}`).join("  "));
    }
  } else if (cmd == "note") {
    if (!a) fail("which preset? e.g. microplink note bass-acid C2");
    const x = renderNote(patchArg(a), b, +(flags.dur || 0.5), { sampleRate: rate, vel: flags.vel ? +flags.vel : undefined });
    save(String(flags.o || `${a.replace(/\.json$/, "")}${b ? "-" + b : ""}.wav`), wav(x, rate));
  } else if (cmd == "song") {
    if (!a) fail("which song? e.g. microplink song lofi");
    const s = songArg(a),
      t0 = performance.now(),
      out = renderSong(flags.loop ? { ...s, loop: true } : s, { sampleRate: rate, seed: +(flags.seed || 0) });
    console.log(`rendered ${(out.left.length / rate).toFixed(1)} s in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
    save(String(flags.o || `${a.replace(/\.json$/, "")}.wav`), wav(out));
  } else if (cmd == "export") {
    const dir = a || "microplink-pack";
    for (const p of PRESETS) {
      const d = join(dir, p.cat);
      mkdirSync(d, { recursive: true });
      const melodic = !p.patch.oneShot || p.cat == "keys";
      if (p.cat == "drums" || p.cat == "fx") writeFileSync(join(d, `${p.name}.wav`), wav(renderNote(p.patch, undefined, p.cat == "fx" ? 3 : 0.5, { sampleRate: rate }), rate));
      else if (melodic) {
        // Melodic presets: C notes over their useful range, so a sampler can map them.
        const octs = p.cat == "bass" ? [1, 2, 3] : p.cat == "pad" ? [3, 4] : [3, 4, 5];
        for (const o of octs) writeFileSync(join(d, `${p.name}-C${o}.wav`), wav(renderNote(p.patch, `C${o}`, p.cat == "pad" ? 3 : 1, { sampleRate: rate }), rate));
      }
    }
    mkdirSync(join(dir, "songs"), { recursive: true });
    for (const d of DEMOS) writeFileSync(join(dir, "songs", `${d.name}.wav`), wav(renderSong(d.song, { sampleRate: rate })));
    console.log(`exported ${PRESETS.length} presets and ${DEMOS.length} songs to ${dir}/`);
  } else fail(`unknown command "${cmd}". Run microplink --help`);
} catch (e: any) {
  fail(String(e.message).replace(/^microplink: /, ""));
}
