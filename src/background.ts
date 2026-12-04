import { loadLooks, onLooksChanged } from "./shared/storage.ts";
import { matchPatterns } from "./shared/match.ts";

browser.runtime.onInstalled.addListener(() => {
  browser.menus.create({
    id: "look-this-site",
    title: "Change this site's look",
    contexts: ["page"],
  });
});

browser.menus.onClicked.addListener((info) => {
  if (info.menuItemId === "look-this-site") browser.sidebarAction.open();
});

// ---- User JS --------------------------------------------------------------
// Look JS runs through the `userScripts` API (optional permission) because it is
// the only way to run arbitrary code strings regardless of the page's CSP.
interface UserScriptsApi {
  register(scripts: { id: string; matches: string[]; js: { code: string }[]; runAt: string }[]): Promise<void>;
  getScripts(): Promise<{ id: string }[]>;
  unregister(filter?: { ids: string[] }): Promise<void>;
}
const userScripts = (browser as unknown as { userScripts?: UserScriptsApi }).userScripts;
const PREFIX = "look-";

let queue: Promise<void> = Promise.resolve();
const syncScripts = () => (queue = queue.then(doSync).catch((e) => console.error("[looks] sync failed", e)));

async function doSync(): Promise<void> {
  if (!userScripts) return;
  const granted = await browser.permissions.contains({ permissions: ["userScripts"] });
  if (!granted) return;

  const existing = (await userScripts.getScripts()).filter((s) => s.id.startsWith(PREFIX));
  if (existing.length) await userScripts.unregister({ ids: existing.map((s) => s.id) });

  const scripts = (await loadLooks())
    .filter((b) => b.enabled && b.js.trim() && b.match.length)
    .map((b) => ({
      id: PREFIX + b.id,
      matches: matchPatterns(b),
      js: [{ code: b.js }],
      runAt: "document_idle",
    }));
  if (scripts.length) await userScripts.register(scripts);
}

onLooksChanged(syncScripts);
browser.permissions.onAdded.addListener(syncScripts);
browser.runtime.onStartup.addListener(syncScripts);
browser.runtime.onInstalled.addListener(syncScripts);
