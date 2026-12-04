export interface FontChoice {
  id: string;
  label: string;
  /** CSS font-family value. Empty = leave the site's own font alone. */
  stack: string;
}

/**
 * Friendly picker choices. Each stack lists fonts that ship with Windows, macOS and
 * Linux so the choice looks distinct everywhere without downloading anything.
 */
export const FONT_CHOICES: FontChoice[] = [
  { id: "default", label: "Site default", stack: "" },
  { id: "classic", label: "Classic", stack: "Georgia, 'Times New Roman', Times, serif" },
  { id: "book", label: "Book", stack: "'Palatino Linotype', Palatino, 'Book Antiqua', serif" },
  { id: "clean", label: "Clean", stack: "'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif" },
  { id: "friendly", label: "Friendly", stack: "'Trebuchet MS', 'Lucida Grande', Tahoma, sans-serif" },
  { id: "wide", label: "Wide", stack: "Verdana, Geneva, 'DejaVu Sans', sans-serif" },
  { id: "rounded", label: "Rounded", stack: "ui-rounded, 'Arial Rounded MT Bold', 'Hiragino Maru Gothic ProN', Nunito, sans-serif" },
  { id: "typewriter", label: "Typewriter", stack: "'Courier New', Courier, monospace" },
  { id: "code", label: "Code", stack: "'Cascadia Mono', Consolas, Menlo, 'DejaVu Sans Mono', monospace" },
  { id: "handwritten", label: "Handwritten", stack: "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', 'Comic Neue', cursive" },
  { id: "bold", label: "Poster", stack: "Impact, 'Arial Black', 'Haettenschweiler', sans-serif" },
];

/** Body-text-friendly choices only, so shuffle never lands on a poster or handwriting face. */
const READABLE = new Set(["classic", "book", "clean", "friendly", "wide", "rounded"]);
export const SHUFFLE_STACKS = FONT_CHOICES.filter((f) => READABLE.has(f.id)).map((f) => f.stack);
