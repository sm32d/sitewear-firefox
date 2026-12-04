import { useEffect, useState } from "preact/hooks";
import type { Look, ColorSettings, FontSettings, TextCase } from "../shared/types.ts";
import { FONT_CHOICES } from "../shared/fonts.ts";
import { DEFAULT_COLOR, newLook } from "../shared/types.ts";
import { looksForHost } from "../shared/match.ts";
import { deleteLook, loadLooks, onLooksChanged, upsertLook } from "../shared/storage.ts";
import { shuffleLook } from "../shared/random.ts";
import { ColorWheel } from "./ColorWheel.tsx";
import { Icon } from "./Icon.tsx";

const CASES: [TextCase, string][] = [
  ["none", "Default"],
  ["lower", "abc"],
  ["upper", "ABC"],
  ["title", "Abc"],
];

const isPreset = (family: string) => FONT_CHOICES.some((f) => f.stack === family);

async function currentHost(): Promise<string> {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  try {
    return new URL(tab?.url ?? "").hostname;
  } catch {
    return "";
  }
}

export function Editor() {
  const [host, setHost] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [all, setAll] = useState<Look[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [undo, setUndo] = useState<Look | null>(null);
  const [rolls, setRolls] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [codeTab, setCodeTab] = useState<"css" | "js">("css");
  const [jsAllowed, setJsAllowed] = useState(true);

  const checkJs = () => browser.permissions.contains({ permissions: ["userScripts"] }).then(setJsAllowed);
  // Must run from a click so Firefox shows the permission prompt.
  const enableJs = () =>
    browser.permissions
      .request({ permissions: ["userScripts"] as unknown as browser._manifest.OptionalPermission[] })
      .then(setJsAllowed);

  useEffect(() => {
    checkJs();
    currentHost().then((h) => {
      setHost(h);
      setLoaded(true);
    });
    loadLooks().then(setAll);
    onLooksChanged(setAll);
  }, []);

  const mine = looksForHost(all, host);
  const look = mine.find((b) => b.id === selected) ?? mine[0];

  const save = (b: Look) => upsertLook(b);
  const setFont = (patch: Partial<FontSettings>) => look && save({ ...look, font: { ...look.font, ...patch } });
  const setColor = (patch: Partial<ColorSettings>) => look && save({ ...look, color: { ...look.color, ...patch } });

  const create = async () => {
    const b = newLook(host);
    await save(b);
    setSelected(b.id);
    setUndo(null);
  };
  const shuffle = () => {
    if (!look) return;
    setUndo(look);
    setRolls((n) => n + 1);
    save(shuffleLook(look));
  };
  const remove = async () => {
    if (!look) return;
    if (!confirmDelete) return setConfirmDelete(true);
    setConfirmDelete(false);
    setSelected(null);
    setUndo(null);
    await deleteLook(look.id);
  };
  const hide = async () => {
    if (!look) return;
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (tab?.id == null) return;
    await browser.tabs.sendMessage(tab.id, { type: "hide:start", lookId: look.id });
    window.close(); // popup closes; harmless no-op in the sidebar
  };

  const openLibrary = () => {
    browser.runtime.openOptionsPage();
    window.close(); // popup closes; harmless no-op in the sidebar
  };

  if (!loaded) return null;

  if (!host)
    return (
      <div class="empty">
        <p class="empty-title">Open a website to change its look</p>
        <p class="muted">Looks change how a site looks every time you visit it.</p>
      </div>
    );

  if (!look)
    return (
      <div class="empty">
        <p class="site">{host}</p>
        <p class="empty-title">No looks for this site yet</p>
        <p class="muted">Change its colors and font, hide parts of the page, or add your own CSS.</p>
        <button class="btn btn-primary" onClick={create}>
          <Icon name="plus" /> Create a look
        </button>
        <button class="btn btn-ghost" onClick={openLibrary}>
          <Icon name="library" /> All looks, import and export
        </button>
      </div>
    );

  const colorIsDefault = JSON.stringify(look.color) === JSON.stringify(DEFAULT_COLOR);

  return (
    <div class="editor">
      <header class="top">
        <div class="site-row">
          <span class="site" title={host}>{host}</span>
          <button class="btn btn-ghost" onClick={create}>
            <Icon name="plus" /> New
          </button>
        </div>
        {mine.length > 1 && (
          <select
            class="look-picker"
            aria-label="Look"
            value={look.id}
            onChange={(e) => {
              setSelected(e.currentTarget.value);
              setUndo(null);
              setConfirmDelete(false);
            }}
          >
            {mine.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name || "Untitled"}
                {b.enabled ? "" : " (off)"}
              </option>
            ))}
          </select>
        )}
        <div class="name-row">
          <input
            class="name"
            aria-label="Look name"
            value={look.name}
            onInput={(e) => save({ ...look, name: e.currentTarget.value })}
          />
          <button
            class="switch"
            role="switch"
            aria-checked={look.enabled}
            aria-label={look.enabled ? "Look is on" : "Look is off"}
            title={look.enabled ? "On" : "Off"}
            onClick={() => save({ ...look, enabled: !look.enabled })}
          />
        </div>
        <div class="actions">
          <button class="btn btn-primary" onClick={shuffle} title="Randomize color and font">
            <span class={"dice" + (rolls ? " rolling" : "")}>
              <Icon key={rolls} name="dice" />
            </span>
            Shuffle
          </button>
          <button
            class="btn btn-icon"
            disabled={!undo}
            aria-label="Undo shuffle"
            title="Undo shuffle"
            onClick={() => {
              if (undo) {
                save(undo);
                setUndo(null);
              }
            }}
          >
            <Icon name="undo" />
          </button>
          <span class="spacer" />
          <button
            class={"btn btn-danger" + (confirmDelete ? " confirming" : " btn-icon")}
            aria-label={confirmDelete ? "Confirm delete look" : "Delete look"}
            title="Delete look"
            onClick={remove}
            onBlur={() => setConfirmDelete(false)}
          >
            <Icon name="trash" />
            {confirmDelete && "Delete?"}
          </button>
        </div>
      </header>

      <section aria-labelledby="h-color">
        <div class="section-head">
          <h2 id="h-color">Color</h2>
          <button class="btn btn-ghost" disabled={colorIsDefault} onClick={() => setColor({ ...DEFAULT_COLOR })}>
            <Icon name="reset" /> Reset
          </button>
        </div>
        <ColorWheel
          hue={look.color.hue}
          saturation={look.color.saturation}
          onChange={(hue, saturation) => setColor({ hue, saturation })}
        />
        <Slider label="Brightness" min={50} max={150} v={look.color.brightness} on={(v) => setColor({ brightness: v })} />
        <Slider label="Contrast" min={50} max={150} v={look.color.contrast} on={(v) => setColor({ contrast: v })} />
        <div class="check-row">
          <span id="l-invert">Smart invert</span>
          <button
            class="switch"
            role="switch"
            aria-checked={look.color.invert}
            aria-labelledby="l-invert"
            onClick={() => setColor({ invert: !look.color.invert })}
          />
        </div>
      </section>

      <section aria-labelledby="h-font">
        <div class="section-head">
          <h2 id="h-font">Font</h2>
        </div>
        <div class="fonts" role="radiogroup" aria-label="Font">
          {FONT_CHOICES.map((f) => {
            const on = look.font.family === f.stack;
            return (
              <button
                key={f.id}
                class="font-tile"
                role="radio"
                aria-checked={on}
                onClick={() => setFont({ family: f.stack })}
              >
                <span class="font-sample" style={f.stack ? { fontFamily: f.stack } : undefined}>Ag</span>
                <span class="font-name">{f.label}</span>
              </button>
            );
          })}
        </div>
        <Slider label="Text size" min={90} max={150} v={look.font.size} on={(v) => setFont({ size: v })} />
        <div class="case-row">
          <span id="l-case">Text case</span>
          <div class="segmented" role="radiogroup" aria-labelledby="l-case">
            {CASES.map(([value, label]) => (
              <button
                key={value}
                role="radio"
                aria-checked={(look.font.textCase ?? "none") === value}
                onClick={() => setFont({ textCase: value })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <details class="more" open={!isPreset(look.font.family)}>
          <summary>Use another font</summary>
          <input
            class="field"
            aria-label="Custom font family"
            value={isPreset(look.font.family) ? "" : look.font.family}
            placeholder="Type a font name, e.g. Garamond"
            onInput={(e) => setFont({ family: e.currentTarget.value })}
          />
        </details>
      </section>

      <section aria-labelledby="h-hide">
        <div class="section-head">
          <h2 id="h-hide">Hidden elements</h2>
          <button class="btn btn-ghost" onClick={hide}>
            <Icon name="scissors" /> Pick elements
          </button>
        </div>
        {look.hidden.length === 0 ? (
          <p class="muted">Nothing hidden yet. Pick elements, then click parts of the page to remove them.</p>
        ) : (
          <ul class="hidden-list">
            {look.hidden.map((s) => (
              <li key={s}>
                <code title={s}>{s}</code>
                <button
                  class="btn btn-icon btn-quiet"
                  aria-label={`Show ${s} again`}
                  title="Show again"
                  onClick={() => save({ ...look, hidden: look.hidden.filter((x) => x !== s) })}
                >
                  <Icon name="x" size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="h-code">
        <div class="section-head">
          <h2 id="h-code">Code</h2>
          <div class="tabs" role="tablist" aria-label="Code language">
            <button role="tab" aria-selected={codeTab === "css"} onClick={() => setCodeTab("css")}>CSS</button>
            <button role="tab" aria-selected={codeTab === "js"} onClick={() => setCodeTab("js")}>JS</button>
          </div>
        </div>
        {codeTab === "css" ? (
          <textarea
            class="code"
            aria-label="Custom CSS"
            rows={8}
            spellcheck={false}
            placeholder="/* applies to this site */"
            value={look.css}
            onInput={(e) => save({ ...look, css: e.currentTarget.value })}
          />
        ) : (
          <>
            {!jsAllowed && (
              <div class="note">
                <p>Running JavaScript needs the “user scripts” permission.</p>
                <button class="btn" onClick={enableJs}>Allow</button>
              </div>
            )}
            <textarea
              class="code"
              aria-label="Custom JavaScript"
              rows={8}
              spellcheck={false}
              placeholder="// runs on this site after the page loads"
              value={look.js}
              onInput={(e) => save({ ...look, js: e.currentTarget.value })}
            />
          </>
        )}
      </section>
    </div>
  );
}

function Slider(p: { label: string; min: number; max: number; v: number; on: (v: number) => void }) {
  return (
    <label class="slider">
      <span class="slider-head">
        <span>{p.label}</span>
        <output>{p.v}%</output>
      </span>
      <input type="range" min={p.min} max={p.max} value={p.v} onInput={(e) => p.on(Number(e.currentTarget.value))} />
    </label>
  );
}
