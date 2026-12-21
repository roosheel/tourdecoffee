import { test } from "node:test";
import assert from "node:assert/strict";
import { weeklyCalendar } from "./ics.mjs";

const text = weeklyCalendar({
  schedule: [
    { weekday: 1, hour: 6, minute: 30 },
    { weekday: 5, hour: 7, minute: 30 },
    { day: "Select Sundays", time: "varies" },
  ],
  club: "Tour de Coffee",
  place: "Apple Store, 5th Ave",
  url: "https://example.com/",
  from: new Date("2026-12-21T12:00:00Z"), // a Monday
});

test("one repeating event per fixed weekday, starting on that weekday", () => {
  assert.equal(text.match(/BEGIN:VEVENT/g).length, 2);
  assert.match(text, /DTSTART;TZID=America\/New_York:20261221T063000\r\n/);
  assert.match(text, /DTSTART;TZID=America\/New_York:20261225T073000\r\n/);
  assert.match(text, /RRULE:FREQ=WEEKLY;BYDAY=FR\r\n/);
});

test("commas are escaped and lines end the way the format requires", () => {
  assert.match(text, /LOCATION:Apple Store\\, 5th Ave\r\n/);
  assert.ok(!/[^\r]\n/.test(text));
});
