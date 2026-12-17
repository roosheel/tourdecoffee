import { test } from "node:test";
import assert from "node:assert/strict";
import { detour, runIdFromPath, runImages, runPath, shopName } from "./runs.js";

test("shopName drops the club prefix and nothing else", () => {
  assert.equal(shopName("Tour de Coffee: Harbour Kafe"), "Harbour Kafe");
  assert.equal(shopName("Tour de Coffee turns 2 -> WatchHouse"), "Tour de Coffee turns 2 -> WatchHouse");
  assert.equal(shopName("Tour de Coffee x Bombas: Georgie's"), "Tour de Coffee x Bombas: Georgie's");
});

test("run paths round-trip through the address", () => {
  assert.equal(runPath(156), "run/156/");
  assert.equal(runIdFromPath("/tourdecoffee/run/156/"), 156);
  assert.equal(runIdFromPath("/tourdecoffee/run/156"), 156);
  assert.equal(runIdFromPath("/tourdecoffee/"), null);
  assert.equal(runIdFromPath("/tourdecoffee/run/abc/"), null);
  assert.deepEqual(runImages(7), { card: "run/7/card.png", receipt: "run/7/receipt.png" });
});

test("detour compares miles run with the straight line", () => {
  const route = [[40.7638, -73.9722], [40.75, -73.99], [40.7783, -73.9722]]; // ends 1 mile north
  const result = detour({ distance: 5 }, route);
  assert.ok(Math.abs(result.straightMiles - 1) < 0.01);
  assert.ok(Math.abs(result.ratio - 5) < 0.05);
});

test("detour has no ratio for a loop, and no figures without a route", () => {
  const loop = [[40.7638, -73.9722], [40.75, -73.99], [40.7638, -73.9722]];
  assert.equal(detour({ distance: 3 }, loop).ratio, null);
  assert.deepEqual(detour({ distance: 3 }, undefined), { straightMiles: null, ratio: null });
});
