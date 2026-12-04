import type { Look } from "./types.ts";
import { DEFAULT_COLOR } from "./types.ts";
import type { TextCase } from "./types.ts";

const TEXT_TRANSFORM: Record<TextCase, string> = {
  none: "",
  lower: "lowercase",
  upper: "uppercase",
  title: "capitalize",
};

/** Build the stylesheet for one look. Pure function, easy to unit test. */
export function lookToCss(b: Look): string {
  const out: string[] = [];
  const c = b.color;
  const colorChanged = JSON.stringify(c) !== JSON.stringify(DEFAULT_COLOR);

  if (colorChanged) {
    const f: string[] = [];
    if (c.invert) f.push("invert(1)", "hue-rotate(180deg)");
    if (c.hue) f.push(`hue-rotate(${c.hue}deg)`);
    if (c.tint) f.push(`sepia(${c.tint}%)`);
    if (c.saturation !== 100) f.push(`saturate(${c.saturation}%)`);
    if (c.brightness !== 100) f.push(`brightness(${c.brightness}%)`);
    if (c.contrast !== 100) f.push(`contrast(${c.contrast}%)`);
    out.push(`html{filter:${f.join(" ")}!important;}`);
    // Undo the filter on media so photos and video keep natural colors.
    if (c.invert || c.hue) {
      const undo = [
        c.hue ? `hue-rotate(${-c.hue}deg)` : "",
        c.invert ? "invert(1) hue-rotate(180deg)" : "",
      ]
        .filter(Boolean)
        .join(" ");
      out.push(`img,video,canvas,picture,svg image{filter:${undo}!important;}`);
    }
  }

  const f = b.font;
  const d: string[] = [];
  if (f.family) d.push(`font-family:${f.family}!important`);
  if (f.weight) d.push(`font-weight:${f.weight}!important`);
  if (f.letterSpacing) d.push(`letter-spacing:${f.letterSpacing / 100}em!important`);
  const tc = TEXT_TRANSFORM[f.textCase ?? "none"];
  if (tc) d.push(`text-transform:${tc}!important`);
  if (d.length) out.push(`body,body *:not(i):not([class*="icon"]){${d.join(";")}}`);
  if (f.size !== 100) out.push(`html{font-size:${f.size}%!important;}`);

  if (b.hidden.length) out.push(`${b.hidden.join(",")}{display:none!important;}`);
  if (b.css.trim()) out.push(b.css);
  return out.join("\n");
}
