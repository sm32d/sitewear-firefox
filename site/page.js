// Drives the "This page's look" panel. It only sets CSS variables on <html>;
// nothing is stored or sent anywhere.
(() => {
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const wheel = $("wheel"), dot = $("dot"), shuffleBtn = $("shuffle"), undoBtn = $("undo"), resetBtn = $("reset");
  const dice = $("dice"), size = $("size"), sizeOut = $("size-out"), readout = $("readout");
  const caseBtns = [...document.querySelectorAll("#case button")];

  const FONTS = [
    { label: "Classic", stack: "Georgia, 'Times New Roman', Times, serif" },
    { label: "Book", stack: "'Palatino Linotype', Palatino, 'Book Antiqua', serif" },
    { label: "Clean", stack: "'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif" },
    { label: "Friendly", stack: "'Trebuchet MS', 'Lucida Grande', Tahoma, sans-serif" },
    { label: "Wide", stack: "Verdana, Geneva, 'DejaVu Sans', sans-serif" },
    { label: "Rounded", stack: "ui-rounded, 'Arial Rounded MT Bold', 'Hiragino Maru Gothic ProN', Nunito, sans-serif" },
  ];
  const CASE_NAMES = { none: "normal case", lowercase: "lowercase", uppercase: "UPPERCASE", capitalize: "Title Case" };
  const START = { h: 285, sat: 1, font: -1, case: "none", size: 100 };

  let state = { ...START };
  let previous = null;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const rand = (a, b) => a + Math.random() * (b - a);

  function paintDot() {
    const r = wheel.clientWidth / 2;
    const a = (state.h * Math.PI) / 180;
    dot.style.transform = `translate(${r + r * state.sat * Math.sin(a)}px, ${r - r * state.sat * Math.cos(a)}px)`;
  }

  function describe() {
    const font = state.font < 0 ? "the page's own font" : FONTS[state.font].label;
    return `Hue ${Math.round(state.h)}°, saturation ${Math.round(state.sat * 100)}%. Font: ${font}. Text size ${state.size}%, ${CASE_NAMES[state.case]}.`;
  }

  function apply(announce = true) {
    root.style.setProperty("--h", Math.round(state.h));
    root.style.setProperty("--sat", state.sat.toFixed(2));
    root.style.setProperty("--scale", (state.size / 100).toFixed(2));
    root.style.setProperty("--case", state.case);
    if (state.font < 0) root.style.removeProperty("--user-font");
    else root.style.setProperty("--user-font", FONTS[state.font].stack);
    size.value = state.size;
    sizeOut.textContent = state.size + "%";
    caseBtns.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.case === state.case)));
    paintDot();
    if (announce) readout.textContent = describe();
  }

  function remember() { previous = { ...state }; undoBtn.disabled = false; }

  // Color wheel: angle = hue, distance from the center = saturation.
  function fromPointer(e) {
    const box = wheel.getBoundingClientRect();
    const dx = e.clientX - (box.left + box.width / 2);
    const dy = e.clientY - (box.top + box.height / 2);
    state.h = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    state.sat = Math.min(1, Math.hypot(dx, dy) / (box.width / 2));
    apply();
  }
  wheel.addEventListener("pointerdown", (e) => { wheel.setPointerCapture(e.pointerId); fromPointer(e); });
  wheel.addEventListener("pointermove", (e) => { if (wheel.hasPointerCapture(e.pointerId)) fromPointer(e); });
  wheel.addEventListener("dblclick", () => { state.h = START.h; state.sat = START.sat; apply(); });
  wheel.addEventListener("keydown", (e) => {
    const big = e.shiftKey ? 4 : 1;
    const moves = { ArrowRight: () => (state.h = (state.h + 5 * big + 360) % 360), ArrowLeft: () => (state.h = (state.h - 5 * big + 360) % 360),
      ArrowUp: () => (state.sat = Math.min(1, state.sat + 0.05 * big)), ArrowDown: () => (state.sat = Math.max(0, state.sat - 0.05 * big)) };
    if (!moves[e.key]) return;
    e.preventDefault(); moves[e.key](); apply();
  });

  shuffleBtn.addEventListener("click", () => {
    remember();
    state.h = rand(0, 360);
    state.sat = rand(0.65, 1);
    let f; do { f = Math.floor(Math.random() * FONTS.length); } while (f === state.font);
    state.font = f;
    state.size = Math.round(rand(95, 115));
    const r = Math.random();
    state.case = r < 0.7 ? "none" : r < 0.8 ? "lowercase" : r < 0.9 ? "uppercase" : "capitalize";
    apply();
    if (!reduce.matches) { dice.classList.remove("rolling"); void dice.getBoundingClientRect(); dice.classList.add("rolling"); }
  });

  undoBtn.addEventListener("click", () => { if (!previous) return; state = previous; previous = null; undoBtn.disabled = true; apply(); });
  resetBtn.addEventListener("click", () => { state = { ...START }; previous = null; undoBtn.disabled = true; apply(); readout.textContent = "Back to the original look."; });

  caseBtns.forEach((b) => b.addEventListener("click", () => { state.case = b.dataset.case; apply(); }));
  size.addEventListener("input", () => { state.size = Number(size.value); apply(); });

  addEventListener("resize", paintDot);
  paintDot();
})();
