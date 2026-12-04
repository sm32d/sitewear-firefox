import { looksForHost } from "./shared/match.ts";
import { lookToCss } from "./shared/css.ts";
import { loadLooks, onLooksChanged } from "./shared/storage.ts";
import type { Look } from "./shared/types.ts";
import { startHider } from "./hider.ts";

const STYLE_ID = "__looks_style__";

function apply(all: Look[]): void {
  const active = looksForHost(all, location.hostname).filter((b) => b.enabled);
  const css = active.map(lookToCss).join("\n");
  let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (!css) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("style");
    el.id = STYLE_ID;
    (document.documentElement || document).appendChild(el);
  }
  if (el.textContent !== css) el.textContent = css;
}

loadLooks().then(apply);
onLooksChanged(apply);

browser.runtime.onMessage.addListener((msg: { type?: string; lookId?: string }) => {
  if (msg?.type === "hide:start" && msg.lookId) startHider(msg.lookId);
});
// TODO(milestone 6): user JS execution.
