import type { Look } from "./types.ts";

/** True if `host` equals `pattern` or is a subdomain of it. "*" matches all. */
export function hostMatches(pattern: string, host: string): boolean {
  if (pattern === "*") return true;
  const p = pattern.toLowerCase().replace(/^www\./, "");
  const h = host.toLowerCase().replace(/^www\./, "");
  return h === p || h.endsWith("." + p);
}

/** WebExtension match patterns for a look's hostnames (used to register user scripts). */
export function matchPatterns(b: Look): string[] {
  if (b.match.includes("*")) return ["<all_urls>"];
  return b.match.flatMap((m) => {
    const h = m.toLowerCase().replace(/^www\./, "");
    return [`*://${h}/*`, `*://*.${h}/*`];
  });
}

export function looksForHost(looks: Look[], host: string): Look[] {
  return looks.filter((b) => b.match.some((m) => hostMatches(m, host)));
}
