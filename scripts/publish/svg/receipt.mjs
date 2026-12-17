// The run receipt: a 1080 x 1920 story image for one run, set like a
// till receipt. It says what the club ran, never who was there.

import { detour, shopName } from "../../../src/lib/runs.js";
import { CLUB_NAME, MEETING_PLACE, SCHEDULE, SITE_URL } from "../../../src/content/club.js";
import { COLOR, FONT } from "../tokens.mjs";
import { clampLines, dashedRule, greekKey, image, printable, routeFigure, scheduleLines, svgDocument, text, wrap } from "./kit.mjs";

export const RECEIPT_SIZE = { width: 1080, height: 1920 };

const PAPER = { left: 120, right: 960, top: 70, bottom: 1850 };
const LEFT = PAPER.left + 70;
const RIGHT = PAPER.right - 70;
const CENTER = (PAPER.left + PAPER.right) / 2;
const BODY = 36; // Courier size; 32 characters fill the line
const NAME_SIZE = 46;
const NAME_COLUMNS = 25;
const ROW = 50; // distance between two receipt rows
const TOOTH = 28;

/** Paper outline with a torn, zigzag top and bottom edge. */
function paperShape() {
  const teeth = Math.round((PAPER.right - PAPER.left) / TOOTH);
  const step = (PAPER.right - PAPER.left) / teeth;
  let d = `M${PAPER.left} ${PAPER.top}`;
  for (let i = 0; i < teeth; i++) d += `l${step / 2} ${-TOOTH / 2}l${step / 2} ${TOOTH / 2}`;
  d += `V${PAPER.bottom}`;
  for (let i = 0; i < teeth; i++) d += `l${-step / 2} ${TOOTH / 2}l${-step / 2} ${-TOOTH / 2}`;
  return `<path d="${d}Z" fill="${COLOR.paper}"/>`;
}

const row = (y, name, value, weight = 400) =>
  text(LEFT, y, name, { size: BODY, weight }) + text(RIGHT, y, value, { size: BODY, weight, anchor: "end" });

const centered = (y, value, options) => text(CENTER, y, value, { anchor: "middle", ...options });

/**
 * @param run          the run (id, name, date, distance)
 * @param route        its [lat, lng] points
 * @param clubMiles    the club's total miles up to and including this run
 * @param cupLogo      path of the cup logo PNG
 */
export function receiptSvg({ run, route, clubMiles, cupLogo }) {
  const { straightMiles, ratio } = detour(run, route);
  const name = clampLines(wrap(printable(shopName(run.name)).toUpperCase(), NAME_COLUMNS), 2);
  const parts = [`<rect width="100%" height="100%" fill="${COLOR.panel}"/>`, paperShape()];
  let y = PAPER.top + 50;

  parts.push(image(cupLogo, CENTER - 75, y, 150, 150));
  y += 220;
  parts.push(centered(y, CLUB_NAME.toUpperCase(), { size: 60, family: FONT.display, weight: 500, spacing: 0.1 }));
  y += 46;
  parts.push(centered(y, "NEW YORK CITY RUN CLUB", { size: 22, family: FONT.label, weight: 600, spacing: 0.24, fill: COLOR.muted }));
  y += 40;
  parts.push(greekKey(LEFT, y, RIGHT - LEFT, 7));
  y += 84;

  parts.push(row(y, "RUN NO.", `#${run.id}`));
  y += ROW;
  parts.push(row(y, "DATE", run.date.toUpperCase()));
  y += 38;
  parts.push(dashedRule(LEFT, RIGHT, y));
  y += 20;

  const map = { x: LEFT, y, width: RIGHT - LEFT, height: 400 };
  parts.push(routeFigure(route, map, { lineWidth: 6, markerRadius: 13 }));
  y += map.height + 48;

  parts.push(text(LEFT, y, "COFFEE AT", { size: 22, family: FONT.label, weight: 600, spacing: 0.24, fill: COLOR.muted }));
  for (const line of name) {
    y += 56;
    parts.push(text(LEFT, y, line, { size: NAME_SIZE, weight: 700 }));
  }
  y += 40;
  parts.push(dashedRule(LEFT, RIGHT, y));
  y += 58;

  parts.push(row(y, "WE RAN", `${run.distance.toFixed(1)} MI`));
  if (straightMiles !== null) {
    y += ROW;
    parts.push(row(y, "STRAIGHT LINE", `${straightMiles.toFixed(1)} MI`));
  }
  if (ratio !== null && ratio >= 1.05) {
    y += ROW;
    parts.push(row(y, "DETOUR", `${ratio.toFixed(1)}X`, 700));
  }
  y += 38;
  parts.push(dashedRule(LEFT, RIGHT, y));
  y += 58;
  parts.push(row(y, "CLUB MILES SO FAR", `${clubMiles.toFixed(1)} MI`));

  // The sign-off sits on the bottom edge. The body above is at its tallest
  // with a two-line name and all three distance rows, and still clears it.
  let foot = PAPER.bottom - 204;
  if (y + 44 > foot - 76) throw new Error(`Receipt for run ${run.id} overflows its paper`);
  parts.push(dashedRule(LEFT, RIGHT, foot - 76));
  parts.push(centered(foot, "THANK YOU. RUN AGAIN.", { size: 40, weight: 700 }));
  foot += 52;
  parts.push(centered(foot, scheduleLines(SCHEDULE).join(", "), { size: 30 }));
  foot += 44;
  parts.push(centered(foot, MEETING_PLACE.toUpperCase(), { size: 30 }));
  foot += 48;
  parts.push(centered(foot, SITE_URL.replace(/^https:\/\/|\/$/g, ""), { size: 24, fill: COLOR.muted }));

  return svgDocument(RECEIPT_SIZE.width, RECEIPT_SIZE.height, parts.join(""));
}
