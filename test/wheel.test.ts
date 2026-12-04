import { test } from "node:test";
import assert from "node:assert/strict";
import { hueSatToPoint, pointToHueSat } from "../src/shared/wheel.ts";

test("top is hue 0, right is 90, bottom is 180, left is 270", () => {
  assert.equal(pointToHueSat(0, -50, 100).hue, 0);
  assert.equal(pointToHueSat(50, 0, 100).hue, 90);
  assert.equal(pointToHueSat(0, 50, 100).hue, 180);
  assert.equal(pointToHueSat(-50, 0, 100).hue, 270);
});

test("saturation scales with radius and clamps at the edge", () => {
  assert.equal(pointToHueSat(0, 0, 100).saturation, 0);
  assert.equal(pointToHueSat(50, 0, 100).saturation, 100);
  assert.equal(pointToHueSat(500, 0, 100).saturation, 200);
});

test("point and settings round-trip", () => {
  const { x, y } = hueSatToPoint(120, 150);
  const back = pointToHueSat(x * 100, y * 100, 100);
  assert.deepEqual(back, { hue: 120, saturation: 150 });
});
