import { test } from "node:test";
import assert from "node:assert/strict";
import { compareMonths, dayKey, monthTitle, monthWeeks, parseRunDate, runsByDay, runsInMonth, shiftMonth, todayIn } from "./calendar.js";

test("December 2026 starts on a Tuesday and fills five weeks", () => {
  const weeks = monthWeeks({ year: 2026, month: 12 });
  assert.equal(weeks.length, 5);
  assert.deepEqual(weeks[0], [null, null, 1, 2, 3, 4, 5]);
  assert.deepEqual(weeks[4], [27, 28, 29, 30, 31, null, null]);
});

test("a month can need six weeks, or exactly four", () => {
  assert.equal(monthWeeks({ year: 2026, month: 8 }).length, 6); // Aug 1, 2026 is a Saturday
  const february = monthWeeks({ year: 2026, month: 2 }); // Feb 1, 2026 is a Sunday
  assert.equal(february.length, 4);
  assert.ok(february.flat().every((day) => day !== null));
});

test("leap day exists in 2028 and not in 2027", () => {
  assert.ok(monthWeeks({ year: 2028, month: 2 }).flat().includes(29));
  assert.ok(!monthWeeks({ year: 2027, month: 2 }).flat().includes(29));
});

test("shiftMonth crosses year ends in both directions", () => {
  assert.deepEqual(shiftMonth({ year: 2026, month: 12 }, 1), { year: 2027, month: 1 });
  assert.deepEqual(shiftMonth({ year: 2026, month: 1 }, -1), { year: 2025, month: 12 });
  assert.deepEqual(shiftMonth({ year: 2026, month: 7 }, -18), { year: 2025, month: 1 });
  assert.ok(compareMonths({ year: 2026, month: 1 }, { year: 2025, month: 12 }) > 0);
  assert.equal(compareMonths({ year: 2026, month: 5 }, { year: 2026, month: 5 }), 0);
});

test("todayIn uses the club's zone, not UTC", () => {
  // 03:00 UTC on Dec 18 is still Dec 17 in New York.
  assert.deepEqual(todayIn("America/New_York", new Date("2026-12-18T03:00:00Z")), { year: 2026, month: 12, day: 17 });
  assert.deepEqual(todayIn("America/New_York", new Date("2026-12-18T12:00:00Z")), { year: 2026, month: 12, day: 18 });
});

test("run dates parse, and anything else is rejected", () => {
  assert.deepEqual(parseRunDate("Jul 12, 2026"), { year: 2026, month: 7, day: 12 });
  assert.deepEqual(parseRunDate("Jan 8, 2025"), { year: 2025, month: 1, day: 8 });
  assert.equal(parseRunDate("2026-07-12"), null);
  assert.equal(parseRunDate("Foo 1, 2026"), null);
});

test("runsByDay groups runs under sortable keys", () => {
  const days = runsByDay([
    { id: 2, date: "Jul 12, 2026" },
    { id: 1, date: "Jul 12, 2026" },
    { id: 3, date: "Jan 8, 2025" },
    { id: 4, date: "no date" },
  ]);
  assert.deepEqual([...days.keys()].sort(), ["2025-01-08", "2026-07-12"]);
  assert.deepEqual(days.get("2026-07-12").map((run) => run.id), [2, 1]);
  assert.equal(dayKey({ year: 2025, month: 1, day: 8 }), "2025-01-08");
  assert.equal(monthTitle({ year: 2026, month: 7 }), "July 2026");
});

test("runsInMonth lists one month's runs, oldest first", () => {
  const days = runsByDay([
    { id: 5, date: "Jul 12, 2026" },
    { id: 4, date: "Jul 1, 2026" },
    { id: 3, date: "Jun 30, 2026" },
  ]);
  assert.deepEqual(runsInMonth(days, { year: 2026, month: 7 }).map(({ day, run }) => [day, run.id]), [[1, 4], [12, 5]]);
  assert.deepEqual(runsInMonth(days, { year: 2026, month: 8 }), []);
});
