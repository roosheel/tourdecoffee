import { test } from "node:test";
import assert from "node:assert/strict";
import { thumbnail } from "./photos.js";

test("a thumbnail is the quarter-size copy of the photo", () => {
  assert.equal(thumbnail("https://cdn.test/a-b_1-1536x2048.jpg"), "https://cdn.test/a-b_1-384x512.jpg");
  assert.equal(thumbnail("https://cdn.test/a-2048x1152.jpg"), "https://cdn.test/a-512x288.jpg");
  // Strava rounds odd sizes down.
  assert.equal(thumbnail("https://cdn.test/a-1515x2048.jpg"), "https://cdn.test/a-378x512.jpg");
});

test("an address without a size is left alone", () => {
  assert.equal(thumbnail("https://cdn.test/a.jpg"), "https://cdn.test/a.jpg");
});
