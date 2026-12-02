/** Pattern-building helpers for songs. */

/** `n` steps of rest, as pattern text. */
export const rest = (n: number) => Array(n).fill(".").join(" ");
/** Repeat a pattern string `n` times. */
export const times = (n: number, s: string) => Array(n).fill(s).join(" ");
/** A token held for `n` steps: hold("C3:maj7", 4) -> "C3:maj7 - - -". */
export const hold = (tok: string, n: number) => [tok, ...Array(n - 1).fill("-")].join(" ");
