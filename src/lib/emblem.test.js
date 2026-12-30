import { test } from "node:test";
import assert from "node:assert/strict";
import { buildEmblem, linePath, middleX } from "./emblem.js";
import { indexSegments, lineAt, paintSegments } from "./emblemPainter.js";

const origin = [40.7638, -73.9722];
const runs = [
  { id: 2, name: "Tour de Coffee: Second Stop", date: "Jan 15, 2025", distance: 3, shopCoords: [40.74, -73.99] },
  { id: 1, name: "Tour de Coffee: First Stop", date: "Jan 8, 2025", distance: 2.5, shopCoords: [40.78, -73.96] },
  // No GPS trace.
  { id: 3, name: "Tour de Coffee: Third Stop", date: "Jan 22, 2025", distance: 4, shopCoords: [40.7, -74.0] },
];
const routes = {
  1: [origin, [40.77, -73.965], [40.78, -73.96]],
  2: [origin, [40.75, -73.98], [40.75, -73.99], [40.74, -73.99]],
};

test("lines come out oldest first, with running miles and whole-number points", () => {
  const emblem = buildEmblem({ runs, routes, origin });
  assert.deepEqual(emblem.lines.map((line) => line.id), [1, 2]);
  assert.deepEqual(emblem.lines.map((line) => line.miles), [2.5, 5.5]);
  assert.ok(emblem.lines.every((line) => line.points.every(Number.isInteger)));
  assert.deepEqual(emblem.totals, { runs: 3, miles: 9.5, shops: 3, firstDate: "Jan 8, 2025", lastDate: "Jan 22, 2025" });
});

test("everything, the meeting point included, lies inside the frame", () => {
  const emblem = buildEmblem({ runs, routes, origin });
  const xs = emblem.lines.flatMap((line) => line.points.filter((_, i) => i % 2 === 0)).concat(emblem.origin[0]);
  const ys = emblem.lines.flatMap((line) => line.points.filter((_, i) => i % 2 === 1)).concat(emblem.origin[1]);
  assert.ok(Math.min(...xs) > 0 && Math.max(...xs) < emblem.width);
  assert.ok(Math.min(...ys) > 0 && Math.max(...ys) < emblem.height);
});

test("north-up puts a northern finish above the meeting point; south-up below", () => {
  const endY = (emblem) => emblem.lines[0].points.at(-1) - emblem.origin[1]; // run 1 ends north
  assert.ok(endY(buildEmblem({ runs, routes, origin })) < 0);
  assert.ok(endY(buildEmblem({ runs, routes, origin, southUp: true })) > 0);
});

test("the middle ignores one far-off run", () => {
  const usual = Array.from({ length: 50 }, () => [100, 0, 100, 400, 300, 400, 300, 0]);
  assert.equal(middleX(usual), 200);
  assert.equal(middleX([...usual, [300, 0, 310, 0, 700, 0]]), 200);
});

test("linePath writes one move and then lines", () => {
  assert.equal(linePath([1, 2, 3, 4, 5, 6]), "M1 2L3 4L5 6");
});

/** A stand-in canvas context that records the segments it is asked to stroke. */
function recordingContext() {
  const segments = [];
  let pen = null;
  return {
    segments,
    beginPath() {},
    stroke() {},
    moveTo(x, y) {
      pen = [x, y];
    },
    lineTo(x, y) {
      segments.push([...pen, x, y].join(","));
      pen = [x, y];
    },
  };
}

test("drawing in several steps strokes the same segments as drawing at once", () => {
  const emblem = buildEmblem({ runs, routes, origin });
  const index = indexSegments(emblem);
  const style = () => ({ color: "#000", width: 1, alpha: 1 });
  assert.equal(index.total, emblem.lines.reduce((sum, line) => sum + line.points.length / 2 - 1, 0));

  const once = recordingContext();
  paintSegments(once, emblem, index, 0, index.total, style);

  const stepped = recordingContext();
  for (let done = 0; done < index.total; done++) paintSegments(stepped, emblem, index, done, done + 1, style);

  assert.equal(once.segments.length, index.total);
  assert.deepEqual(stepped.segments, once.segments);
});

test("lineAt names the line a segment belongs to", () => {
  const index = { total: 5, ends: [2, 5] };
  assert.deepEqual([0, 1, 2, 4, 5].map((segment) => lineAt(index, segment)), [0, 0, 1, 1, 1]);
});
