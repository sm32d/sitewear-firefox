import { test } from "node:test";
import assert from "node:assert/strict";
import { isStableClass, selectorFor } from "../src/shared/selector.ts";
import type { El } from "../src/shared/selector.ts";

function el(tag: string, o: { id?: string; cls?: string[]; parent?: El } = {}): El {
  const e = {
    tagName: tag.toUpperCase(),
    id: o.id ?? "",
    classList: o.cls ?? [],
    parentElement: o.parent ?? null,
    parentNode: (o.parent as unknown as { children: El[] }) ?? null,
    children: [] as El[],
  };
  if (o.parent) (o.parent as unknown as { children: El[] }).children.push(e);
  return e;
}

// Fake document: counts matches by checking the selector against a fixed list.
const doc = (matches: Record<string, number>) => ({
  count: (s: string) => matches[s] ?? 2,
  escape: (s: string) => s,
});

test("unstable class names are rejected", () => {
  assert.ok(isStableClass("sidebar"));
  assert.ok(!isStableClass("css-1x2y3z"));
  assert.ok(!isStableClass("a1b2c3d4"));
});

test("prefers a unique id", () => {
  const e = el("div", { id: "banner" });
  assert.equal(selectorFor(e, doc({ "#banner": 1 })), "#banner");
});

test("uses tag.class when unique", () => {
  const html = el("html");
  const body = el("body", { parent: html });
  const e = el("aside", { cls: ["promo"], parent: body });
  assert.equal(selectorFor(e, doc({ "aside.promo": 1 })), "aside.promo");
});

test("climbs ancestors when the leaf is ambiguous", () => {
  const html = el("html");
  const body = el("body", { parent: html });
  const wrap = el("div", { id: "main", parent: body });
  const e = el("p", { cls: ["ad"], parent: wrap });
  assert.equal(selectorFor(e, doc({ "#main": 1, "#main > p.ad": 1 })), "#main > p.ad");
});
