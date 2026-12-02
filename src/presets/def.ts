import type { Patch } from "../core/types.ts";

export const CATEGORIES = {
  drums: "Drums & percussion",
  bass: "Bass",
  lead: "Leads",
  pad: "Pads",
  keys: "Keys & plucks",
  fx: "FX & transitions",
} as const;
export type Category = keyof typeof CATEGORIES;

/** One preset as authored: name -> [description, tags, patch]. Tags say which styles it suits. */
export interface Preset {
  name: string;
  cat: Category;
  desc: string;
  tags: string[];
  patch: Patch;
}

export const def = (cat: Category, list: Record<string, [string, string, Patch]>): Preset[] =>
  Object.entries(list).map(([name, [desc, tags, patch]]) => ({ name, cat, desc, tags: tags.split(" ").filter(Boolean), patch }));
