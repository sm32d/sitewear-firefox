import { selectorFor } from "./shared/selector.ts";
import type { El } from "./shared/selector.ts";
import { loadLooks, upsertLook } from "./shared/storage.ts";

const ROOT_ID = "__looks_hider__";

let active = false;

/** Start the hide picker for the given look. Clicking an element hides it. */
export function startHider(lookId: string): void {
  if (active) return;
  active = true;

  const root = document.createElement("div");
  root.id = ROOT_ID;
  root.style.cssText = "all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;";
  const box = document.createElement("div");
  box.style.cssText =
    "position:fixed;pointer-events:none;background:rgba(255,60,60,.25);outline:2px solid #ff3c3c;transition:all .05s;";
  const bar = document.createElement("div");
  bar.style.cssText =
    "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);background:#111;color:#fff;" +
    "font:13px system-ui,sans-serif;padding:8px 14px;border-radius:8px;pointer-events:auto;";
  bar.textContent = "Click an element to hide it · Ctrl+Z undo · Esc or Enter to finish";
  root.append(box, bar);
  document.documentElement.appendChild(root);

  const doc = {
    count: (s: string) => {
      try {
        return document.querySelectorAll(s).length;
      } catch {
        return 0;
      }
    },
    escape: (s: string) => CSS.escape(s),
  };

  const targetOf = (e: Event): Element | null => {
    const t = e.target as Element | null;
    if (!t || t === document.documentElement || t === document.body || root.contains(t)) return null;
    return t;
  };

  const onMove = (e: MouseEvent) => {
    const t = targetOf(e);
    if (!t) {
      box.style.display = "none";
      return;
    }
    const r = t.getBoundingClientRect();
    box.style.cssText +=
      `;display:block;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;`;
  };

  const block = (e: Event) => {
    if (targetOf(e)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  };

  const onClick = async (e: MouseEvent) => {
    const t = targetOf(e);
    if (!t) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    box.style.display = "none";
    const selector = selectorFor(t as unknown as El, doc);
    const look = (await loadLooks()).find((b) => b.id === lookId);
    if (!look || look.hidden.includes(selector)) return;
    await upsertLook({ ...look, hidden: [...look.hidden, selector] });
  };

  const onKey = async (e: KeyboardEvent) => {
    if (e.key === "Escape" || e.key === "Enter") {
      e.preventDefault();
      stop();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      const look = (await loadLooks()).find((b) => b.id === lookId);
      if (look?.hidden.length) await upsertLook({ ...look, hidden: look.hidden.slice(0, -1) });
    }
  };

  const stop = () => {
    document.removeEventListener("mousemove", onMove, true);
    document.removeEventListener("click", onClick, true);
    for (const t of ["mousedown", "mouseup", "pointerdown", "pointerup", "auxclick", "contextmenu"])
      document.removeEventListener(t, block, true);
    document.removeEventListener("keydown", onKey, true);
    root.remove();
    active = false;
  };

  document.addEventListener("mousemove", onMove, true);
  document.addEventListener("click", onClick, true);
  for (const t of ["mousedown", "mouseup", "pointerdown", "pointerup", "auxclick", "contextmenu"])
    document.addEventListener(t, block, true);
  document.addEventListener("keydown", onKey, true);
}
