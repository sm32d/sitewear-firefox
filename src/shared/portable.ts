import type { ColorSettings, FontSettings, Look, TextCase } from "./types.ts";
import { DEFAULT_COLOR, DEFAULT_FONT } from "./types.ts";

export const EXPORT_FORMAT = "sitewear-looks";
export const EXPORT_VERSION = 1;
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

export interface ExportFile {
  format: typeof EXPORT_FORMAT;
  version: number;
  exportedAt: string;
  looks: Look[];
}

export function serializeLooks(looks: Look[], now: Date = new Date()): string {
  const file: ExportFile = { format: EXPORT_FORMAT, version: EXPORT_VERSION, exportedAt: now.toISOString(), looks };
  return JSON.stringify(file, null, 2);
}

export interface ImportResult {
  looks: Look[];
  /** Entries that could not be used (no valid site, not an object). */
  skipped: number;
  /** Imported looks that contain JavaScript. They arrive switched off. */
  withScript: number;
  /** Imported looks that contain custom CSS. */
  withCss: number;
  /** Set when nothing could be read at all. */
  error?: string;
}

const clamp = (v: unknown, lo: number, hi: number, fallback: number): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : fallback;

const str = (v: unknown, max: number): string => (typeof v === "string" ? v.slice(0, max) : "");

/** "https://www.Example.com/path" -> "example.com". Returns "" when it is not a usable host. */
export function cleanHost(input: unknown): string {
  if (typeof input !== "string") return "";
  const s = input.trim().toLowerCase();
  if (s === "*") return "*";
  const host = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, "").split(/[/?#:]/)[0].replace(/^www\./, "");
  return /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(host) && host.length <= 253 ? host : "";
}

function cleanColor(v: unknown): ColorSettings {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return {
    hue: clamp(o.hue, 0, 360, DEFAULT_COLOR.hue),
    saturation: clamp(o.saturation, 0, 200, DEFAULT_COLOR.saturation),
    brightness: clamp(o.brightness, 50, 150, DEFAULT_COLOR.brightness),
    contrast: clamp(o.contrast, 50, 150, DEFAULT_COLOR.contrast),
    tint: clamp(o.tint, 0, 100, DEFAULT_COLOR.tint),
    invert: o.invert === true,
  };
}

const CASES: TextCase[] = ["none", "lower", "upper", "title"];

function cleanFont(v: unknown): FontSettings {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return {
    // The family is written into a stylesheet, so drop characters that could end the declaration.
    family: str(o.family, 200).replace(/[;{}<>]/g, "").trim(),
    size: clamp(o.size, 50, 200, DEFAULT_FONT.size),
    weight: clamp(o.weight, 0, 900, DEFAULT_FONT.weight),
    letterSpacing: clamp(o.letterSpacing, -20, 100, DEFAULT_FONT.letterSpacing),
    textCase: CASES.includes(o.textCase as TextCase) ? (o.textCase as TextCase) : "none",
  };
}

function cleanLook(raw: unknown, newId: () => string): Look | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const match = Array.isArray(o.match) ? [...new Set(o.match.map(cleanHost).filter(Boolean))] : [];
  if (!match.length) return null;
  const js = str(o.js, 200_000);
  const hidden = Array.isArray(o.hidden)
    ? o.hidden.filter((s): s is string => typeof s === "string" && s.length <= 300 && !/[{}]/.test(s)).slice(0, 200)
    : [];
  return {
    id: newId(), // always fresh, so importing never overwrites an existing look
    name: str(o.name, 80).trim() || "Imported look",
    // Code from a file is not trusted: a look with JavaScript starts switched off.
    enabled: js.trim() ? false : o.enabled !== false,
    match,
    color: cleanColor(o.color),
    font: cleanFont(o.font),
    hidden,
    css: str(o.css, 200_000),
    js,
  };
}

/** Accepts an export file, a bare array of looks, or a single look. Never throws. */
export function parseImport(text: string, newId: () => string = () => crypto.randomUUID()): ImportResult {
  const empty: ImportResult = { looks: [], skipped: 0, withScript: 0, withCss: 0 };
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ...empty, error: "This file isn't valid JSON." };
  }

  let items: unknown[];
  if (Array.isArray(data)) items = data;
  else if (data && typeof data === "object") {
    const o = data as Record<string, unknown>;
    if (Array.isArray(o.looks)) {
      if (o.format !== undefined && o.format !== EXPORT_FORMAT) return { ...empty, error: "This file wasn't exported from Sitewear." };
      if (typeof o.version === "number" && o.version > EXPORT_VERSION)
        return { ...empty, error: "This file comes from a newer version of Sitewear. Update the add-on and try again." };
      items = o.looks;
    } else if ("match" in o) items = [o];
    else return { ...empty, error: "No looks found in this file." };
  } else return { ...empty, error: "No looks found in this file." };

  const looks: Look[] = [];
  let skipped = 0;
  for (const item of items) {
    const look = cleanLook(item, newId);
    if (look) looks.push(look);
    else skipped++;
  }
  if (!looks.length) return { ...empty, skipped, error: "No usable looks found in this file." };
  return {
    looks,
    skipped,
    withScript: looks.filter((l) => l.js.trim()).length,
    withCss: looks.filter((l) => l.css.trim()).length,
  };
}

/** A safe file name fragment: "Night reading!" -> "night-reading". */
export function slug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "look";
}
