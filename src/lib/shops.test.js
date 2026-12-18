import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanShopName, groupRunsByShop, shopKey } from "./shops.js";

const CUBE = [40.7638, -73.9722];
const SAME_BLOCK = [40.7639, -73.9723];
const DOWNTOWN = [40.7093, -74.0067];
const run = (id, name, shopCoords) => ({ id, name: `Tour de Coffee: ${name}`, shopCoords });

test("cleanShopName drops what a title adds around the shop", () => {
  assert.equal(
    cleanShopName("Tour de Coffee turns 2 —-> WatchHouse 5th Ave."),
    "WatchHouse 5th Ave."
  );
  assert.equal(
    cleanShopName("Tour de Coffee: WatchHouse (Global Running Day with Shokz 🎧)"),
    "WatchHouse"
  );
  assert.equal(cleanShopName("Tour de Coffee: Harbour Kafe"), "Harbour Kafe");
});

test("shopKey ignores case, accents, emoji and punctuation", () => {
  assert.equal(shopKey("Tour de Coffee: La Cabra 🐐"), shopKey("Tour de Coffee: la cabra"));
  assert.equal(shopKey("Tour de Coffee: Koré Coffee"), "kore coffee");
});

test("different shops on one block stay different shops", () => {
  const shops = groupRunsByShop([
    run(1, "Milkweed Studio", CUBE),
    run(2, "Gem Home", SAME_BLOCK),
    run(3, "Koré Coffee", SAME_BLOCK),
  ]);
  assert.deepEqual(
    shops.map((shop) => shop.name),
    ["Milkweed Studio", "Gem Home", "Koré Coffee"]
  );
});

test("a generic word is not enough to merge two shops on one block", () => {
  const shops = groupRunsByShop([run(1, "Gasoline Alley Coffee", CUBE), run(2, "SEY Coffee", SAME_BLOCK)]);
  assert.equal(shops.length, 2);
});

test("the same name is the same shop, wherever the route ended", () => {
  const shops = groupRunsByShop([
    run(1, "Supermoon Bakehouse", CUBE),
    run(2, "Harbour Kafe", CUBE),
    run(3, "Supermoon Bakehouse", DOWNTOWN),
  ]);
  assert.equal(shops.length, 2);
  assert.deepEqual(
    shops[0].runs.map((visit) => visit.id),
    [1, 3]
  );
  assert.deepEqual(shops[0].coords, CUBE);
});

test("one shop worded three ways is one shop, under its plainest common name", () => {
  const shops = groupRunsByShop([
    { id: 1, name: "Tour de Coffee turns 2 —-> WatchHouse 5th Ave.", shopCoords: CUBE },
    run(2, "WatchHouse (Global Running Day with Shokz 🎧)", SAME_BLOCK),
    run(3, "WatchHouse 5th Ave.", SAME_BLOCK),
  ]);
  assert.equal(shops.length, 1);
  assert.equal(shops[0].name, "WatchHouse 5th Ave.");
  assert.equal(shops[0].runs.length, 3);
});

test("names that only share a word are different shops when they are far apart", () => {
  const shops = groupRunsByShop([run(1, "Blue Bottle Bryant", CUBE), run(2, "Blue Door", DOWNTOWN)]);
  assert.equal(shops.length, 2);
});
