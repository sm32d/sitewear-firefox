import { test } from "node:test";
import assert from "node:assert/strict";
import { hostMatches } from "../src/shared/match.ts";
import { lookToCss } from "../src/shared/css.ts";
import { randomColor } from "../src/shared/random.ts";
import type { Look } from "../src/shared/types.ts";
import { DEFAULT_COLOR, DEFAULT_FONT } from "../src/shared/types.ts";

const base: Look = {
  id: "1", name: "t", enabled: true, match: ["example.com"],
  color: { ...DEFAULT_COLOR }, font: { ...DEFAULT_FONT }, hidden: [], css: "", js: "",
};

test("host matching covers subdomains and www", () => {
  assert.ok(hostMatches("example.com", "www.example.com"));
  assert.ok(hostMatches("example.com", "a.b.example.com"));
  assert.ok(!hostMatches("example.com", "notexample.com"));
  assert.ok(hostMatches("*", "anything.org"));
});

test("default look produces no css", () => {
  assert.equal(lookToCss(base), "");
});

test("hide and css are emitted", () => {
  const css = lookToCss({ ...base, hidden: [".ad", "#banner"], css: "a{color:red}" });
  assert.match(css, /\.ad,#banner\{display:none!important;\}/);
  assert.match(css, /a\{color:red\}/);
});

test("shuffle stays within readable ranges", () => {
  for (let i = 0; i < 200; i++) {
    const c = randomColor();
    assert.ok(c.contrast >= 90 && c.brightness >= 80);
  }
});

import { matchPatterns } from "../src/shared/match.ts";

test("match patterns cover apex and subdomains; * means all urls", () => {
  assert.deepEqual(matchPatterns({ ...base, match: ["www.example.com"] }), ["*://example.com/*", "*://*.example.com/*"]);
  assert.deepEqual(matchPatterns({ ...base, match: ["*"] }), ["<all_urls>"]);
});

test("text case maps to text-transform; older looks without it still work", () => {
  assert.match(lookToCss({ ...base, font: { ...DEFAULT_FONT, textCase: "upper" } }), /text-transform:uppercase!important/);
  assert.match(lookToCss({ ...base, font: { ...DEFAULT_FONT, textCase: "title" } }), /text-transform:capitalize!important/);
  const { textCase: _t, ...legacy } = DEFAULT_FONT;
  assert.equal(lookToCss({ ...base, font: legacy }), "");
});

import { shuffleLook } from "../src/shared/random.ts";

test("shuffle re-rolls color, font, size and case; keeps hides, css, js, name", () => {
  const b: Look = { ...base, name: "Mine", hidden: [".x"], css: "a{}", js: "1" };
  let changedCase = 0;
  for (let i = 0; i < 300; i++) {
    const s = shuffleLook(b);
    assert.notEqual(s.font.family, b.font.family);
    assert.ok(s.font.family);
    assert.ok(s.font.size >= 95 && s.font.size <= 120);
    assert.ok(s.color.contrast >= 90 && s.color.brightness >= 80);
    if (s.font.textCase !== "none") changedCase++;
    assert.deepEqual([s.name, s.hidden, s.css, s.js, s.match], [b.name, b.hidden, b.css, b.js, b.match]);
    const next = shuffleLook(s);
    assert.notEqual(next.font.family, s.font.family, "consecutive rolls never repeat the font");
  }
  assert.ok(changedCase > 0, "case is part of the shuffle");
});
