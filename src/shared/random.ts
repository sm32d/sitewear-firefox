import type { Look, ColorSettings, FontSettings, TextCase } from "./types.ts";
import { SHUFFLE_STACKS } from "./fonts.ts";

type Rng = () => number;
const between = (r: Rng, lo: number, hi: number) => Math.round(lo + r() * (hi - lo));

/**
 * Ranges are clamped so results stay readable: contrast never drops below 90%,
 * brightness stays in 80-115%, and text size in 95-120%.
 */
export function randomColor(r: Rng = Math.random): ColorSettings {
  return {
    hue: between(r, 0, 359),
    saturation: between(r, 70, 170),
    brightness: between(r, 80, 115),
    contrast: between(r, 90, 130),
    tint: r() < 0.3 ? between(r, 10, 50) : 0,
    invert: r() < 0.4,
  };
}

/** UPPER and lower are hard to read in body text, so "none"/"title" dominate. */
function randomCase(r: Rng): TextCase {
  const x = r();
  return x < 0.6 ? "none" : x < 0.85 ? "title" : x < 0.93 ? "lower" : "upper";
}

/** Always picks a family different from the current one, so every roll visibly changes. */
export function randomFont(base: FontSettings, r: Rng = Math.random): FontSettings {
  const options = SHUFFLE_STACKS.filter((s) => s !== base.family);
  return {
    ...base,
    family: options[Math.floor(r() * options.length)],
    size: between(r, 95, 120),
    textCase: randomCase(r),
  };
}

/** The dice button: re-rolls every visual setting. Name, match, hidden elements, CSS and JS are kept. */
export function shuffleLook(b: Look, r: Rng = Math.random): Look {
  return { ...b, color: randomColor(r), font: randomFont(b.font, r) };
}
