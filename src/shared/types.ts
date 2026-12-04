export interface ColorSettings {
  hue: number; // 0-360 (hue-rotate degrees)
  saturation: number; // 0-200 (%), 100 = unchanged
  brightness: number; // 50-150 (%), 100 = unchanged
  contrast: number; // 50-150 (%), 100 = unchanged
  tint: number; // 0-100 (%) sepia tint strength
  invert: boolean; // smart invert / dark mode
}

export interface FontSettings {
  family: string; // "" = site default
  size: number; // percent, 100 = unchanged
  weight: number; // 0 = site default
  letterSpacing: number; // em * 100, 0 = unchanged
  /** Older saved looks have no value; treat missing as "none". */
  textCase?: TextCase;
}

export type TextCase = "none" | "lower" | "upper" | "title";

export interface Look {
  id: string;
  name: string;
  enabled: boolean;
  /** Hostnames, e.g. "example.com" (also matches subdomains). "*" = every site. */
  match: string[];
  color: ColorSettings;
  font: FontSettings;
  hidden: string[]; // CSS selectors to hide
  css: string;
  js: string;
}

export const DEFAULT_COLOR: ColorSettings = {
  hue: 0,
  saturation: 100,
  brightness: 100,
  contrast: 100,
  tint: 0,
  invert: false,
};

export const DEFAULT_FONT: FontSettings = {
  family: "",
  size: 100,
  weight: 0,
  letterSpacing: 0,
  textCase: "none",
};

export function newLook(host: string): Look {
  return {
    id: crypto.randomUUID(),
    name: "New Look",
    enabled: true,
    match: [host],
    color: { ...DEFAULT_COLOR },
    font: { ...DEFAULT_FONT },
    hidden: [],
    css: "",
    js: "",
  };
}
