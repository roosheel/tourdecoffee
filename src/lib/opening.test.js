import { test } from "node:test";
import assert from "node:assert/strict";
import {
  beatProgress,
  coverRadius,
  DRAW_BEAT,
  IRIS_BEAT,
  irisRadius,
  trackProgress,
} from "./opening.js";

test("trackProgress runs from 0 to 1 over the pinned distance", () => {
  // A 2700px track with a 1000px stage scrolls 1700px while pinned.
  assert.equal(trackProgress(300, 2700, 1000), 0);
  assert.equal(trackProgress(0, 2700, 1000), 0);
  assert.equal(trackProgress(-850, 2700, 1000), 0.5);
  assert.equal(trackProgress(-1700, 2700, 1000), 1);
  assert.equal(trackProgress(-4000, 2700, 1000), 1);
});

test("trackProgress is 0 when the track is not taller than its stage", () => {
  assert.equal(trackProgress(-200, 1000, 1000), 0);
});

test("beatProgress clamps to the beat", () => {
  const beat = { start: 0.25, end: 0.75 };
  assert.equal(beatProgress(0, beat), 0);
  assert.equal(beatProgress(0.25, beat), 0);
  assert.equal(beatProgress(0.5, beat), 0.5);
  assert.equal(beatProgress(1, beat), 1);
});

test("the photo is whole at the top and the drawing is whole before release", () => {
  assert.equal(beatProgress(0, IRIS_BEAT), 0);
  assert.equal(beatProgress(0, DRAW_BEAT), 0);
  assert.ok(DRAW_BEAT.start < IRIS_BEAT.end, "the first routes leave while the iris closes");
  assert.ok(DRAW_BEAT.end < 1, "the finished emblem holds before the stage is released");
});

test("coverRadius reaches the farthest corner", () => {
  assert.equal(coverRadius(0, 0, 3, 4), 5);
  assert.equal(coverRadius(3, 4, 3, 4), 5);
  assert.equal(coverRadius(1.5, 2, 3, 4), 2.5);
});

test("irisRadius closes from the open radius to the closed radius", () => {
  assert.equal(irisRadius(0, 400, 6), 400);
  assert.equal(irisRadius(1, 400, 6), 6);
  let previous = Infinity;
  for (let t = 0; t <= 1; t += 0.1) {
    const radius = irisRadius(t, 400, 6);
    assert.ok(radius < previous, "the radius only shrinks");
    previous = radius;
  }
  assert.ok(irisRadius(0.5, 400, 6) < 203, "more than half the travel is done by the midpoint");
});
