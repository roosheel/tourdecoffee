// Link preview images (1200 x 630): one per run, and one for the home page.

import { linePath } from "../../../src/lib/emblem.js";
import { shopName } from "../../../src/lib/runs.js";
import { CITY, CLUB_NAME } from "../../../src/content/club.js";
import { COLOR, FONT } from "../tokens.mjs";
import { clampLines, image, printable, routeFigure, svgDocument, text, wrap } from "./kit.mjs";

export const CARD_SIZE = { width: 1200, height: 630 };

const label = (x, y, value, fill = COLOR.muted) =>
  text(x, y, value, { size: 22, family: FONT.label, weight: 600, spacing: 0.24, fill });

/** Emblem lines as SVG paths; the newest run is in the accent color. */
export function emblemPaths(emblem, { inkWidth, accentWidth, inkOpacity = 0.3 }) {
  const last = emblem.lines.length - 1;
  return emblem.lines
    .map((line, i) =>
      i === last
        ? `<path d="${linePath(line.points)}" stroke="${COLOR.accent}" stroke-width="${accentWidth}"/>`
        : `<path d="${linePath(line.points)}" stroke="${COLOR.ink}" stroke-opacity="${inkOpacity}" stroke-width="${inkWidth}"/>`,
    )
    .join("");
}

export function runCardSvg({ run, route, cupLogo }) {
  const name = printable(shopName(run.name));
  // The text column is 450 wide. Long names drop to a smaller size so that
  // three lines always hold them.
  const [size, columns] = name.length > 36 ? [46, 18] : [62, 13];
  const lines = clampLines(wrap(name, columns), 3);
  const x = 700;
  const parts = [
    `<rect width="100%" height="100%" fill="${COLOR.paper}"/>`,
    `<rect width="630" height="630" fill="${COLOR.panel}"/>`,
    routeFigure(route, { x: 50, y: 50, width: 530, height: 530 }, { lineWidth: 6, markerRadius: 12 }),
    label(x, 120, `RUN NO. ${run.id}`, COLOR.accentInk),
  ];

  let y = 120 + size * 1.25;
  for (const line of lines) {
    parts.push(text(x, y, line, { size, family: FONT.display, weight: 500, spacing: 0.02 }));
    y += size * 1.14;
  }
  parts.push(text(x, y + 14, `${run.date}. ${run.distance.toFixed(1)} miles.`, { size: 30 }));

  parts.push(image(cupLogo, x - 14, 486, 96, 96));
  parts.push(text(x + 92, 532, CLUB_NAME, { size: 32, family: FONT.display, weight: 500, spacing: 0.04 }));
  parts.push(label(x + 92, 566, CITY.toUpperCase()));

  return svgDocument(CARD_SIZE.width, CARD_SIZE.height, parts.join(""));
}

export function homeCardSvg({ emblem, wordmark }) {
  const { totals, origin, width, height } = emblem;
  // Show the densest part of the emblem: a window around the meeting point.
  const windowHeight = width * (CARD_SIZE.height / 560);
  const top = Math.max(0, Math.min(height - windowHeight, origin[1] - windowHeight * 0.42));
  const parts = [
    `<rect width="100%" height="100%" fill="${COLOR.paper}"/>`,
    `<svg x="620" y="0" width="560" height="${CARD_SIZE.height}" viewBox="0 ${top} ${width} ${windowHeight}" fill="none" stroke-linejoin="round" stroke-linecap="round">` +
      emblemPaths(emblem, { inkWidth: 2.6, accentWidth: 5 }) +
      `<circle cx="${origin[0]}" cy="${origin[1]}" r="13" fill="${COLOR.paper}" stroke="${COLOR.ink}" stroke-width="5"/></svg>`,
    image(wordmark, 70, 70, 420, 280),
    label(74, 420, `${CITY} run club`.toUpperCase()),
    text(74, 474, `${totals.runs} runs. ${totals.miles.toFixed(1)} miles.`, { size: 32 }),
    text(74, 518, `${totals.shops} coffee shops so far.`, { size: 32 }),
    text(74, 574, "Every line is a run.", { size: 24, fill: COLOR.muted }),
  ];
  return svgDocument(CARD_SIZE.width, CARD_SIZE.height, parts.join(""));
}
