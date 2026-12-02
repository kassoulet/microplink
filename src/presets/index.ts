/** The preset library: every preset with its category, description and style tags. */
import type { Patch } from "../core/types.ts";
import bass from "./bass.ts";
import drums from "./drums.ts";
import fx from "./fx.ts";
import keys from "./keys.ts";
import lead from "./lead.ts";
import pad from "./pad.ts";
import { LEVELS } from "./levels.gen.ts";
import type { Preset } from "./def.ts";

export { CATEGORIES } from "./def.ts";
export type { Category, Preset } from "./def.ts";

/** Presets as authored, before level matching. */
export const RAW: Preset[] = [...drums, ...bass, ...lead, ...pad, ...keys, ...fx];

/** Every preset, level-matched (see scripts/levels.ts) so they mix at sensible levels out of the box. */
export const PRESETS: Preset[] = RAW.map((p) => ({ ...p, patch: { ...p.patch, gain: (p.patch.gain ?? 1) * (LEVELS[p.name] ?? 1) } as Patch }));

export const presets: Record<string, Patch> = Object.fromEntries(PRESETS.map((p) => [p.name, p.patch]));
