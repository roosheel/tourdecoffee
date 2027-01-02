import { test } from "node:test";
import assert from "node:assert/strict";
import { decodePolyline, encodePolyline } from "./polyline.js";

test("encodes the example in Google's documentation", () => {
  const points = [[38.5, -120.2], [40.7, -120.95], [43.252, -126.453]];
  assert.equal(encodePolyline(points), "_p~iF~ps|U_ulLnnqC_mqNvxq`@");
  assert.deepEqual(decodePolyline("_p~iF~ps|U_ulLnnqC_mqNvxq`@"), points);
});

test("a route survives the round trip", () => {
  const route = [[40.76383, -73.97225], [40.76383, -73.97225], [40.75, -73.99001], [40.80012, -73.9]];
  assert.deepEqual(decodePolyline(encodePolyline(route)), route);
  assert.deepEqual(decodePolyline(encodePolyline([])), []);
});
