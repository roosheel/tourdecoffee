import { test } from "node:test";
import assert from "node:assert/strict";
import { countNeighborhoods, matchesSearch, recordsOf, usualDistance } from "./shopIndex.js";

const shops = [
  { name: "Koré Coffee", neighborhood: "SoHo", runs: [{ id: 3, distance: 4 }] },
  { name: "SEY Coffee", neighborhood: "Bushwick", runs: [{ id: 2, distance: 9 }, { id: 1, distance: 2 }] },
];
const runs = shops.flatMap((shop) => shop.runs);

test("search ignores case and accents, and covers neighborhoods", () => {
  assert.equal(matchesSearch(shops[0], { query: "KORE", neighborhood: "" }), true);
  assert.equal(matchesSearch(shops[1], { query: "bushw", neighborhood: "" }), true);
  assert.equal(matchesSearch(shops[1], { query: "coffee", neighborhood: "SoHo" }), false);
});

test("neighborhoods are counted in alphabetical order", () => {
  assert.deepEqual(countNeighborhoods(shops), [{ name: "Bushwick", count: 1 }, { name: "SoHo", count: 1 }]);
});

test("records point at real runs", () => {
  assert.deepEqual(recordsOf(runs, shops).map((record) => record.runId), [2, 1, 2]);
});

test("usualDistance is the middle half of the runs", () => {
  assert.deepEqual(usualDistance([1, 3, 4, 5, 6, 7, 20].map((distance) => ({ distance }))), [3, 6]);
});
