import { test } from "node:test";
import assert from "node:assert/strict";
import { withPageMeta } from "./pages.mjs";
import { clampLines, greekKey, printable, scheduleLines, wrap } from "./svg/kit.mjs";
import { receiptSvg } from "./svg/receipt.mjs";
import { runCardSvg } from "./svg/cards.mjs";
import { token } from "./tokens.mjs";

test("printable keeps accents, drops emoji and tidies what they leave behind", () => {
  assert.equal(printable("Café Lyria"), "Café Lyria");
  assert.equal(printable("Mottley Kitchen (+ Bronx 10 miler cheering 📣)"), "Mottley Kitchen (+ Bronx 10 miler cheering)");
  assert.equal(printable("Rainy 🌧️ run"), "Rainy run");
  assert.equal(printable("Kāhve"), "Kahve");
  assert.equal(printable("Georgie’s Cafe"), "Georgie’s Cafe");
});

test("wrap breaks on spaces, splits words that are too long, and clamps", () => {
  assert.deepEqual(wrap("one two three four", 9), ["one two", "three", "four"]);
  assert.deepEqual(wrap("abcdefghij kl", 4), ["abcd", "efgh", "ij", "kl"]);
  assert.deepEqual(clampLines(["a", "b", "c."], 2), ["a", "b..."]);
  assert.deepEqual(clampLines(["a", "b"], 2), ["a", "b"]);
});

test("scheduleLines groups days that share a start time", () => {
  const schedule = [
    { weekday: 1, day: "Monday", time: "6:30am" },
    { weekday: 3, day: "Wednesday", time: "6:30am" },
    { weekday: 5, day: "Friday", time: "7:30am" },
    { weekday: 0, day: "Sunday", occasional: true },
  ];
  assert.deepEqual(scheduleLines(schedule), ["MON + WED 6:30AM", "FRI 7:30AM"]);
});

test("greekKey draws whole keys only", () => {
  const keys = (width) => greekKey(0, 0, width, 10).match(/V0H/g).length;
  assert.equal(keys(100), 2);
  assert.equal(keys(149), 2);
  assert.equal(keys(150), 3);
});

test("tokens are read from the stylesheet, and an unknown one is an error", () => {
  assert.match(token("accent"), /^#[0-9a-f]{6}$/i);
  assert.throws(() => token("no-such-token"), /Unknown design token/);
});

const HTML = `<!DOCTYPE html><html><head>
    <title>Old</title>
    <meta name="description" content="Old description" />
  </head><body></body></html>`;
const PAGE = {
  title: `Run 9: "Quotes" & <Tags>`,
  description: "A run.",
  url: "https://example.org/run/9/",
  image: "https://example.org/run/9/card.png",
  imageAlt: "Route",
  imageSize: { width: 1200, height: 630 },
};

test("withPageMeta sets title, description and preview tags, escaped", () => {
  const html = withPageMeta(HTML, PAGE);
  assert.ok(html.includes("<title>Run 9: &quot;Quotes&quot; &amp; &lt;Tags&gt;</title>"));
  assert.ok(html.includes('<meta name="description" content="A run." />'));
  assert.ok(html.includes('<meta property="og:image" content="https://example.org/run/9/card.png" />'));
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image" />'));
  assert.ok(!html.includes("Old"));
});

test("withPageMeta refuses a template it cannot edit", () => {
  assert.throws(() => withPageMeta("<html><body></body></html>", PAGE), /no longer has/);
});

const RUN = { id: 9, name: "Tour de Coffee: A Shop With A Very Long Name That Must Wrap Twice Or More 📣", date: "Jan 8, 2025", distance: 6.2 };
const ROUTE = [[40.7638, -73.9722], [40.75, -73.98], [40.7665, -73.9722]];
const CUP = new URL("../../src/assets/tdc-logo.png", import.meta.url).pathname;

test("the receipt holds the tallest body: long name and all three distance rows", () => {
  const svg = receiptSvg({ run: RUN, route: ROUTE, clubMiles: 123.4, cupLogo: CUP });
  for (const expected of ["#9", "JAN 8, 2025", "WE RAN", "STRAIGHT LINE", "DETOUR", "123.4 MI", "THANK YOU. RUN AGAIN."]) {
    assert.ok(svg.includes(expected), `missing ${expected}`);
  }
  assert.ok(!svg.includes("📣"));
});

test("the run card clamps a long name to three lines", () => {
  const svg = runCardSvg({ run: RUN, route: ROUTE, cupLogo: CUP });
  assert.equal(svg.match(/font-family="Bodoni Moda" font-size="46"/g).length, 3);
  assert.ok(svg.includes("RUN NO. 9"));
});
