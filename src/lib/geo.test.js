import { test } from "node:test";
import assert from "node:assert/strict";
import { boundsOf, createProjection, distanceMiles, fitInside, simplify } from "./geo.js";

test("one degree of latitude is about 69.1 miles", () => {
  const miles = distanceMiles([40, -74], [41, -74]);
  assert.ok(Math.abs(miles - 69.09) < 0.05, `got ${miles}`);
});

test("projection agrees with great-circle distance at city scale", () => {
  const cube = [40.7638, -73.9722];
  const battery = [40.7033, -74.017];
  const [east, north] = createProjection(cube)(battery);
  assert.ok(east < 0 && north < 0, "the Battery is south-west of the cube");
  assert.ok(Math.abs(Math.hypot(east, north) - distanceMiles(cube, battery)) < 0.01);
});

test("simplify drops points on a straight line and keeps a corner", () => {
  const straight = [[0, 0], [1, 0.001], [2, 0], [3, 0.001], [4, 0]];
  assert.deepEqual(simplify(straight, 0.01), [[0, 0], [4, 0]]);

  const corner = [[0, 0], [2, 0], [4, 0], [4, 2], [4, 4]];
  assert.deepEqual(simplify(corner, 0.01), [[0, 0], [4, 0], [4, 4]]);
});

test("simplify leaves one and two point lines alone", () => {
  assert.deepEqual(simplify([[1, 1]], 1), [[1, 1]]);
  assert.deepEqual(simplify([[1, 1], [2, 2]], 1), [[1, 1], [2, 2]]);
});

test("boundsOf and fitInside center a drawing in a box", () => {
  assert.deepEqual(boundsOf([[1, 5], [3, 2]]), { minX: 1, minY: 2, maxX: 3, maxY: 5 });
  // A 10 x 20 drawing in a 100 x 100 box: scaled 5x, centered sideways.
  assert.deepEqual(fitInside(10, 20, { x: 0, y: 0, width: 100, height: 100 }), {
    scale: 5,
    offsetX: 25,
    offsetY: 0,
  });
});
