import { test } from "node:test";
import assert from "node:assert/strict";
import { groupRunsByShop } from "./shops.js";
import { formatDuration, summarizeRuns } from "./runStats.js";

test("durations read in minutes, then hours and minutes", () => {
  assert.equal(formatDuration(3120), "52 min");
  assert.equal(formatDuration(3580), "1 hr 0 min"); // rounds up to the hour
  assert.equal(formatDuration(3840), "1 hr 4 min");
});

test("the summary averages distance and time and finds the longest run", () => {
  const run = (id, distance, movingTime) => ({
    id, distance, movingTime, name: `Tour de Coffee: Shop ${id}`, hood: "", stars: 0, shopCoords: [40.7 + id, -74],
  });
  const runs = [run(3, 4, 2400), run(2, 8, 4800), run(1, 3, 1800)];
  const summary = summarizeRuns(runs, groupRunsByShop(runs));
  assert.equal(summary.avgDistance, "5.0");
  assert.equal(summary.avgTime, "50 min");
  assert.equal(summary.longest.id, 2);
});
