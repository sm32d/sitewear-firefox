import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanHost, parseImport, serializeLooks, slug } from "../src/shared/portable.ts";
import type { Look } from "../src/shared/types.ts";
import { DEFAULT_COLOR, DEFAULT_FONT } from "../src/shared/types.ts";

const look: Look = {
  id: "orig", name: "Night reading", enabled: true, match: ["example.com"],
  color: { ...DEFAULT_COLOR, invert: true, hue: 200 }, font: { ...DEFAULT_FONT, family: "Georgia, serif", textCase: "title" },
  hidden: ["#banner"], css: "a{color:red}", js: "",
};
let n = 0;
const ids = () => `new-${++n}`;

test("export then import round-trips with fresh ids", () => {
  const r = parseImport(serializeLooks([look]), ids);
  assert.equal(r.error, undefined);
  assert.equal(r.looks.length, 1);
  assert.notEqual(r.looks[0].id, "orig");
  assert.deepEqual({ ...r.looks[0], id: "" }, { ...look, id: "" });
  assert.equal(r.withCss, 1);
});

test("looks with JavaScript arrive switched off and are counted", () => {
  const r = parseImport(serializeLooks([{ ...look, js: "alert(1)" }]), ids);
  assert.equal(r.looks[0].enabled, false);
  assert.equal(r.withScript, 1);
});

test("accepts a bare array and a single look", () => {
  assert.equal(parseImport(JSON.stringify([look, look]), ids).looks.length, 2);
  assert.equal(parseImport(JSON.stringify(look), ids).looks.length, 1);
});

test("rejects bad files with a clear error", () => {
  assert.match(parseImport("not json").error!, /valid JSON/);
  assert.match(parseImport("{}").error!, /No looks/);
  assert.match(parseImport(JSON.stringify({ format: "other", looks: [] })).error!, /wasn't exported/);
  assert.match(parseImport(JSON.stringify({ format: "sitewear-looks", version: 99, looks: [look] })).error!, /newer version/);
  assert.match(parseImport(JSON.stringify([{ name: "no sites" }])).error!, /No usable/);
});

test("skips unusable entries but keeps the good ones", () => {
  const r = parseImport(JSON.stringify([look, { name: "bad", match: ["not a host!!"] }, 5]), ids);
  assert.equal(r.looks.length, 1);
  assert.equal(r.skipped, 2);
});

test("values are clamped and stylesheet-breaking characters removed", () => {
  const evil = { ...look, color: { hue: 9999, brightness: -5, contrast: "x" }, font: { family: "Arial;}body{display:none" }, hidden: ["a{}", ".ok"] };
  const r = parseImport(JSON.stringify([evil]), ids).looks[0];
  assert.equal(r.color.hue, 360);
  assert.equal(r.color.brightness, 50);
  assert.equal(r.color.contrast, 100);
  assert.ok(!/[;{}]/.test(r.font.family));
  assert.deepEqual(r.hidden, [".ok"]);
});

test("hosts are normalised", () => {
  assert.equal(cleanHost("https://www.Example.com/a?b=1"), "example.com");
  assert.equal(cleanHost("sub.example.co.uk:8080"), "sub.example.co.uk");
  assert.equal(cleanHost("*"), "*");
  assert.equal(cleanHost("bad host"), "");
  assert.equal(cleanHost(42), "");
});

test("file name slug", () => {
  assert.equal(slug("Night reading!"), "night-reading");
  assert.equal(slug("???"), "look");
});
