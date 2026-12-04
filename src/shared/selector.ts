/** Minimal element surface so the generator can be unit tested without a DOM. */
export interface El {
  tagName: string;
  id: string;
  classList: ArrayLike<string>;
  parentElement: El | null;
  parentNode?: { children: ArrayLike<El> } | null;
}

export interface Doc {
  count(selector: string): number;
  escape(s: string): string;
}

/** Classes that look generated (hashes, css-in-js) are unstable across deploys. */
export function isStableClass(c: string): boolean {
  if (c.length > 30 || c.length < 2) return false;
  if (/\d{3,}/.test(c)) return false;
  if (/^(css|sc|jsx|svelte|_)-?[a-z0-9]{4,}$/i.test(c)) return false;
  if (/^[a-z0-9]{6,}$/i.test(c) && /\d/.test(c) && /[a-z]/i.test(c)) return false;
  return true;
}

function nthOfType(el: El): number {
  const sibs = Array.from(el.parentNode?.children ?? []).filter((s) => s.tagName === el.tagName);
  return sibs.length > 1 ? sibs.indexOf(el) + 1 : 0;
}

function segment(el: El, doc: Doc, withNth: boolean): string {
  const tag = el.tagName.toLowerCase();
  const classes = Array.from(el.classList).filter(isStableClass).slice(0, 2);
  let s = tag + classes.map((c) => "." + doc.escape(c)).join("");
  if (withNth) {
    const n = nthOfType(el);
    if (n) s += `:nth-of-type(${n})`;
  }
  return s;
}

/**
 * Shortest reasonably stable selector that matches exactly this element.
 * Order of preference: unique #id, unique tag.class, then ancestor path
 * (adding :nth-of-type only when needed).
 */
export function selectorFor(el: El, doc: Doc): string {
  if (el.id && !/\d{4,}/.test(el.id)) {
    const s = "#" + doc.escape(el.id);
    if (doc.count(s) === 1) return s;
  }

  const parts: string[] = [];
  let cur: El | null = el;
  while (cur && cur.tagName.toLowerCase() !== "html") {
    if (cur.id && !/\d{4,}/.test(cur.id) && doc.count("#" + doc.escape(cur.id)) === 1) {
      parts.unshift("#" + doc.escape(cur.id));
      break;
    }
    parts.unshift(segment(cur, doc, false));
    const candidate = parts.join(" > ");
    if (doc.count(candidate) === 1) return candidate;
    cur = cur.parentElement;
  }

  // Not unique yet: pin positions with nth-of-type along the whole path.
  const pinned: string[] = [];
  cur = el;
  while (cur && cur.tagName.toLowerCase() !== "html") {
    if (cur.id && !/\d{4,}/.test(cur.id) && doc.count("#" + doc.escape(cur.id)) === 1) {
      pinned.unshift("#" + doc.escape(cur.id));
      break;
    }
    pinned.unshift(segment(cur, doc, true));
    cur = cur.parentElement;
  }
  return pinned.join(" > ");
}
