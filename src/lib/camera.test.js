import { test } from "node:test";
import assert from "node:assert/strict";
import { between, viewOf } from "./camera.js";

const frame = { width: 400, height: 200, padding: 50, maxScale: 10 };

test("viewOf centers the lines and fits the tighter side", () => {
  const view = viewOf([[0, 0, 100, 100]], frame);
  assert.deepEqual([view.x, view.y], [50, 50]);
  assert.equal(view.scale, 1); // 100px of room for 100 units of height
});

test("viewOf shows every line and respects maxScale", () => {
  assert.equal(viewOf([[0, 0, 10, 10], [0, 0, 300, 10]], frame).scale, 1);
  assert.equal(viewOf([[0, 0, 1, 1]], frame).scale, 10);
});

test("between starts and ends exactly on its views", () => {
  const a = { x: 0, y: 0, scale: 1 };
  const b = { x: 10, y: 20, scale: 4 };
  assert.deepEqual(between(a, b, 0), a);
  assert.deepEqual(between(a, b, 1), b);
  assert.equal(between(a, b, 0.5).scale, 2);
});
