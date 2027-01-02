import { test } from "node:test";
import assert from "node:assert/strict";
import { cupLevels, formatRating } from "./rating.js";

test("a rating out of ten fills five cups, the last one in part", () => {
  assert.deepEqual(cupLevels(10), [1, 1, 1, 1, 1]);
  assert.deepEqual(cupLevels(8.5), [1, 1, 1, 1, 0.25]);
  assert.deepEqual(cupLevels(7), [1, 1, 1, 0.5, 0]);
});

test("ratings show one decimal at most", () => {
  assert.equal(formatRating(8.66), "8.7");
  assert.equal(formatRating(9), "9");
});
