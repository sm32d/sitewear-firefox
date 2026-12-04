import { render } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import type { Look } from "../shared/types.ts";
import { loadLooks, onLooksChanged, saveLooks } from "../shared/storage.ts";
import { MAX_IMPORT_BYTES, parseImport, serializeLooks, slug } from "../shared/portable.ts";
import { downloadText } from "../ui/download.ts";
import { BrandBar } from "../ui/Brand.tsx";
import { Icon } from "../ui/Icon.tsx";

type Status = { kind: "ok" | "warn" | "error"; text: string } | null;

function Library() {
  const [looks, setLooks] = useState<Look[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadLooks().then((l) => {
      setLooks(l);
      setLoaded(true);
    });
    onLooksChanged(setLooks);
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const exportAll = () => {
    downloadText(`sitewear-looks-${today}.json`, serializeLooks(looks));
    setStatus({ kind: "ok", text: `Exported ${looks.length} ${looks.length === 1 ? "look" : "looks"}.` });
  };
  const exportOne = (l: Look) => {
    downloadText(`sitewear-${slug(l.name)}.json`, serializeLooks([l]));
    setStatus({ kind: "ok", text: `Exported “${l.name}”.` });
  };
  const toggle = (l: Look) => saveLooks(looks.map((x) => (x.id === l.id ? { ...x, enabled: !x.enabled } : x)));
  const remove = (l: Look) => {
    if (confirming !== l.id) return setConfirming(l.id);
    setConfirming(null);
    saveLooks(looks.filter((x) => x.id !== l.id));
  };

  const onFile = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ""; // allow picking the same file again
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) return setStatus({ kind: "error", text: "That file is too large to be a Sitewear export." });

    const result = parseImport(await file.text());
    if (result.error) return setStatus({ kind: "error", text: result.error });

    await saveLooks([...looks, ...result.looks]);
    const n = result.looks.length;
    const parts = [`Imported ${n} ${n === 1 ? "look" : "looks"}.`];
    if (result.withScript)
      parts.push(`${result.withScript} contain${result.withScript === 1 ? "s" : ""} JavaScript and ${result.withScript === 1 ? "was" : "were"} left off. Read the code before switching ${result.withScript === 1 ? "it" : "them"} on.`);
    if (result.withCss) parts.push(`${result.withCss} ${result.withCss === 1 ? "has" : "have"} custom CSS.`);
    if (result.skipped) parts.push(`${result.skipped} skipped (no valid site).`);
    setStatus({ kind: result.withScript || result.skipped ? "warn" : "ok", text: parts.join(" ") });
  };

  return (
    <main class="library">
      <BrandBar />
      <header class="lib-head">
        <h1>Your looks</h1>
        <div class="actions">
          <button class="btn" onClick={() => fileInput.current?.click()}>
            <Icon name="upload" /> Import
          </button>
          <button class="btn btn-primary" onClick={exportAll} disabled={!looks.length}>
            <Icon name="download" /> Export all
          </button>
        </div>
        <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={onFile} />
      </header>

      {status && (
        <p class={"status " + status.kind} role="status">
          {status.text}
        </p>
      )}

      {loaded && looks.length === 0 ? (
        <div class="empty">
          <p class="empty-title">No looks yet</p>
          <p class="muted">Open a website, click the Sitewear button, and create a look. Or import a file someone shared with you.</p>
        </div>
      ) : (
        <ul class="lib-list">
          {looks.map((l) => (
            <li key={l.id} class={l.enabled ? "" : "off"}>
              <div class="lib-main">
                <span class="lib-name">{l.name}</span>
                <span class="muted lib-meta">
                  {l.match.map((m) => (m === "*" ? "All sites" : m)).join(", ")}
                  {l.hidden.length > 0 && ` · ${l.hidden.length} hidden`}
                  {l.css.trim() && " · CSS"}
                  {l.js.trim() && " · JS"}
                </span>
              </div>
              <button
                class="switch"
                role="switch"
                aria-checked={l.enabled}
                aria-label={`${l.name}: ${l.enabled ? "on" : "off"}`}
                onClick={() => toggle(l)}
              />
              <button class="btn btn-icon" aria-label={`Export ${l.name}`} title="Export" onClick={() => exportOne(l)}>
                <Icon name="download" />
              </button>
              <button
                class={"btn btn-danger" + (confirming === l.id ? " confirming" : " btn-icon")}
                aria-label={confirming === l.id ? `Confirm delete ${l.name}` : `Delete ${l.name}`}
                title="Delete"
                onClick={() => remove(l)}
                onBlur={() => setConfirming(null)}
              >
                <Icon name="trash" />
                {confirming === l.id && "Delete?"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

render(<Library />, document.getElementById("app")!);
