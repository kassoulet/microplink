/** The gallery: preset grid + keyboard, demo songs, live song editor. Bundled by scripts/gallery.ts. */
import {
  CATEGORIES,
  DEMOS,
  PRESETS,
  hold,
  kits,
  loadSong,
  playBuffer,
  playNote,
  rest,
  stopAll,
  times,
  toBuffer,
  renderSongAsync,
  unlockAudio,
  wav,
  type Playing,
  type Song,
} from "../src/index.ts";

unlockAudio();
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const el = (tag: string, cls = "", text = "") => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

// ---------- presets ----------
let current = "keys-ep",
  octave = 4,
  filter = "all";
const demoNote = (name: string) => {
  const p = PRESETS.find((x) => x.name == name)!;
  if (p.cat == "drums" || p.cat == "fx") return playNote(name, undefined, { dur: p.cat == "fx" ? 2.5 : 0.3 });
  const o = p.cat == "bass" ? 2 : p.cat == "pad" ? 3 : 4;
  if (p.cat == "pad") for (const n of [`C${o}`, `E${o}`, `G${o}`, `B${o}`]) playNote(name, n, { dur: 1.6, volume: 0.6 });
  else [0, 4, 7, 12].forEach((s, i) => playNote(name, 12 * (o + 1) + s, { dur: 0.18, when: i * 0.16 }));
};
const grid = $("grid"),
  filters = $("filters");
const drawGrid = () => {
  grid.replaceChildren(
    ...PRESETS.filter((p) => filter == "all" || p.cat == filter).map((p) => {
      const b = el("button", `tile cat-${p.cat}${p.name == current ? " on" : ""}`);
      b.append(el("b", "", p.name), el("span", "", p.desc), el("i", "", p.tags.join(" · ")));
      b.onclick = () => {
        current = p.name;
        $("current").textContent = current;
        drawGrid();
        demoNote(p.name);
      };
      return b;
    }),
  );
};
for (const [k, t] of [["all", "All"], ...Object.entries(CATEGORIES)]) {
  const b = el("button", k == filter ? "on" : "", t);
  b.onclick = () => {
    filter = k;
    for (const c of filters.children) c.classList.toggle("on", c == b);
    drawGrid();
  };
  filters.append(b);
}
drawGrid();

// ---------- keyboard ----------
const KEYS = "awsedftgyhujk",
  piano = $("piano"),
  keyEls: HTMLElement[] = [];
const press = (i: number) => {
  const p = PRESETS.find((x) => x.name == current)!,
    midi = 12 * (octave + 1) + i;
  playNote(current, p.cat == "drums" && !p.patch.note ? undefined : midi, { dur: p.cat == "pad" ? 1.2 : 0.35 });
  keyEls[i]?.classList.add("down");
  setTimeout(() => keyEls[i]?.classList.remove("down"), 150);
};
for (let i = 0; i < 13; i++) {
  const black = [1, 3, 6, 8, 10].includes(i % 12),
    k = el("div", black ? "key black" : "key", KEYS[i].toUpperCase());
  k.onpointerdown = () => press(i);
  keyEls.push(k);
  piano.append(k);
}
addEventListener("keydown", (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || (e.target as HTMLElement).tagName == "TEXTAREA") return;
  const i = KEYS.indexOf(e.key.toLowerCase());
  if (i >= 0) press(i);
  else if (e.key == "z" || e.key == "x") {
    octave = Math.max(0, Math.min(7, octave + (e.key == "z" ? -1 : 1)));
    $("octave").textContent = String(octave);
  }
});

// ---------- demo songs ----------
let playing: Playing | undefined;
const stop = () => {
  playing?.stop(0.1);
  playing = undefined;
  stopAll();
};
const cache = new Map<string, AudioBuffer>();
const songList = $("song-list"),
  GROUPS = { classic: "Classics", dance: "Dance", hiphop: "Hip-hop", retro: "Retro", acoustic: "Acoustic & soundtrack" };
let lastGroup = "";
for (const d of DEMOS) {
  if (d.group != lastGroup) songList.append(el("h3", "group", GROUPS[(lastGroup = d.group)]));
  const k = kits[d.name];
  const card = el("div", "song"),
    btn = el("button", "primary", "▶"),
    bar = el("div", "bar"),
    fill = el("div", "fill");
  bar.append(fill);
  const roles = el("small", "roles", k ? Object.entries(k.roles).map(([r, p]) => `@${r} ${p}`).join(" · ") : "");
  card.append(btn, el("b", "", d.name), el("span", "", `${k?.bpm ?? d.song.bpm ?? 120} bpm · ${d.desc}`), roles, bar);
  btn.onclick = async () => {
    if (btn.textContent == "■") return stop(), (btn.textContent = "▶");
    stop();
    for (const b of songList.querySelectorAll("button")) b.textContent = "▶";
    btn.textContent = "…";
    let buf = cache.get(d.name);
    if (!buf) {
      buf = await loadSong(d.song, { loop: true, onProgress: (p) => (fill.style.width = `${p * 100}%`) });
      cache.set(d.name, buf!);
    }
    fill.style.width = "100%";
    playing = playBuffer(buf!, { loop: true });
    btn.textContent = "■";
    loadIntoEditor(d.name);
  };
  songList.append(card);
}

// ---------- editor ----------
const text = $<HTMLTextAreaElement>("ed-text"),
  status = $("ed-status"),
  sel = $<HTMLSelectElement>("ed-load");
const pretty = (s: Song) =>
  JSON.stringify(s, null, 2)
    // keep short arrays (verb, delay, chorus, human) on one line
    .replace(/\[\s+([-\d.,\s]+?)\s+\]/g, (_, a) => `[${a.replace(/\s+/g, " ")}]`);
const loadIntoEditor = (name: string) => {
  sel.value = name;
  text.value = pretty(DEMOS.find((d) => d.name == name)!.song);
};
for (const d of DEMOS) sel.append(new Option(d.name, d.name));
sel.onchange = () => loadIntoEditor(sel.value);
loadIntoEditor("techno");

const parse = (): Song | undefined => {
  try {
    // A JS expression, so comments, trailing commas and the helpers rest/times/hold work.
    return new Function("rest", "times", "hold", `return (${text.value})`)(rest, times, hold);
  } catch (e: any) {
    status.textContent = `✗ ${e.message}`;
  }
};
const render = async (loop: boolean) => {
  const s = parse();
  if (!s) return;
  status.textContent = "rendering…";
  const t0 = performance.now();
  try {
    const out = await renderSongAsync(loop ? { ...s, loop: true } : s, {
      sampleRate: 44100,
      onProgress: (p) => (status.textContent = `rendering ${Math.round(p * 100)} %`),
    });
    status.textContent = `✓ ${(out.left.length / out.sampleRate).toFixed(1)} s rendered in ${((performance.now() - t0) / 1000).toFixed(2)} s`;
    return out;
  } catch (e: any) {
    status.textContent = `✗ ${e.message}`;
  }
};
const playEditor = async (loop: boolean) => {
  const out = await render(loop);
  if (!out) return;
  stop();
  playing = playBuffer(toBuffer(out), { loop });
};
$("ed-play").onclick = () => playEditor(false);
$("ed-loop").onclick = () => playEditor(true);
$("ed-stop").onclick = stop;
$("ed-wav").onclick = async () => {
  const out = await render(false);
  if (!out) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([wav(out)], { type: "audio/wav" }));
  a.download = `${sel.value || "song"}.wav`;
  a.click();
};
text.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key == "Enter") playEditor(false);
  if (e.key == "Tab") {
    e.preventDefault();
    text.setRangeText("  ", text.selectionStart, text.selectionEnd, "end");
  }
});
