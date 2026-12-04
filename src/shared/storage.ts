import type { Look } from "./types.ts";

const KEY = "looks";

export async function loadLooks(): Promise<Look[]> {
  const r = await browser.storage.local.get(KEY);
  return (r[KEY] as Look[] | undefined) ?? [];
}

export async function saveLooks(looks: Look[]): Promise<void> {
  await browser.storage.local.set({ [KEY]: looks });
}

export async function upsertLook(b: Look): Promise<void> {
  const all = await loadLooks();
  const i = all.findIndex((x) => x.id === b.id);
  if (i >= 0) all[i] = b;
  else all.push(b);
  await saveLooks(all);
}

export async function deleteLook(id: string): Promise<void> {
  await saveLooks((await loadLooks()).filter((b) => b.id !== id));
}

export function onLooksChanged(cb: (looks: Look[]) => void): void {
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[KEY]) cb((changes[KEY].newValue as Look[]) ?? []);
  });
}
