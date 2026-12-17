import { test } from "node:test";
import assert from "node:assert/strict";
import { CALENDAR_PATH, sectionHref, viewFromPath } from "./routes.js";

test("only the calendar address shows the calendar page", () => {
  assert.equal(viewFromPath(`/tourdecoffee/${CALENDAR_PATH}`), "calendar");
  assert.equal(viewFromPath("/tourdecoffee/calendar"), "calendar");
  assert.equal(viewFromPath("/tourdecoffee/"), "home");
  assert.equal(viewFromPath("/tourdecoffee/run/156/"), "home");
  assert.equal(viewFromPath("/tourdecoffee/calendar/extra/"), "home");
});

test("section links are anchors at home and lead home from other pages", () => {
  assert.equal(sectionHref("about", "home", "/tourdecoffee/"), "#about");
  assert.equal(sectionHref("about", "calendar", "/tourdecoffee/"), "/tourdecoffee/#about");
});
