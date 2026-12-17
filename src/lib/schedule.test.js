import { test } from "node:test";
import assert from "node:assert/strict";
import { describeNextRun, describeWeek, nextUsualRun, slotOn, weeklyPattern } from "./schedule.js";

const NEW_YORK = "America/New_York";
const SCHEDULE = [
  { weekday: 1, day: "Monday", time: "6:30am", hour: 6, minute: 30 },
  { weekday: 3, day: "Wednesday", time: "6:30am", hour: 6, minute: 30 },
  { weekday: 5, day: "Friday", time: "7:30am", hour: 7, minute: 30 },
  { day: "Select Sundays", time: "varies", theme: true },
];
// New York is UTC-5 in December and UTC-4 in July.
const next = (iso) => nextUsualRun(SCHEDULE, NEW_YORK, new Date(iso));

test("Thursday just after midnight: Friday is tomorrow", () => {
  const result = next("2026-12-17T05:30:00Z");
  assert.equal(result.slot.day, "Friday");
  assert.equal(result.daysAway, 1);
  assert.equal(describeNextRun(result), "tomorrow at 7:30am");
});

test("Friday after the run has left: Monday", () => {
  const result = next("2026-12-18T13:00:00Z"); // 8:00am Friday
  assert.equal(result.slot.day, "Monday");
  assert.equal(describeNextRun(result), "Monday at 6:30am");
});

test("Monday before the start, in summer time: today", () => {
  const result = next("2026-07-06T10:00:00Z"); // 6:00am Monday, UTC-4
  assert.equal(result.daysAway, 0);
  assert.equal(describeNextRun(result), "today at 6:30am");
});

test("Monday at the start time itself: the run has gone, so Wednesday", () => {
  assert.equal(next("2026-12-14T11:30:00Z").slot.day, "Wednesday");
});

test("theme runs with no fixed weekday are never offered", () => {
  const saturday = next("2026-12-19T15:00:00Z");
  assert.equal(saturday.slot.day, "Monday");
  assert.equal(nextUsualRun([{ day: "Select Sundays", time: "varies" }], NEW_YORK), null);
});

test("the weekly pattern groups days by start time and leaves theme runs out", () => {
  assert.deepEqual(weeklyPattern(SCHEDULE), [
    { time: "6:30am", days: ["Mon", "Wed"] },
    { time: "7:30am", days: ["Fri"] },
  ]);
  assert.equal(describeWeek(SCHEDULE), "Mon and Wed at 6:30am, Fri at 7:30am");
});

test("slotOn finds the slot for a weekday", () => {
  assert.equal(slotOn(SCHEDULE, 5).time, "7:30am");
  assert.equal(slotOn(SCHEDULE, 0), undefined); // Sundays are theme runs with no fixed date
  assert.equal(slotOn(SCHEDULE, 2), undefined);
});
