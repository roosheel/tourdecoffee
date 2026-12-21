import { test } from "node:test";
import assert from "node:assert/strict";
import { isInside, neighborhoodAt } from "./atlas.js";

const square = (lat, lng, size = 0.01) => [
  [lat, lng],
  [lat, lng + size],
  [lat + size, lng + size],
  [lat + size, lng],
];
const hoods = [
  { name: "West", rings: [square(40.7, -74.02)] },
  { name: "East", rings: [square(40.7, -74.0)] },
];

test("isInside tells inside from outside", () => {
  assert.equal(isInside([40.705, -74.015], hoods[0].rings[0]), true);
  assert.equal(isInside([40.705, -74.005], hoods[0].rings[0]), false);
});

test("neighborhoodAt names the outline a point is in", () => {
  assert.equal(neighborhoodAt([40.705, -73.995], hoods), "East");
});

test("a point just off an outline takes the nearest one, a far point takes none", () => {
  assert.equal(neighborhoodAt([40.7, -74.021], hoods), "West");
  assert.equal(neighborhoodAt([41.5, -74.0], hoods), null);
});
