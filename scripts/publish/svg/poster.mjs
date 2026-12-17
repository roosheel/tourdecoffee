// The poster: 18 x 24 inches at 300 dpi. Every route the club has run,
// framed by the Greek key from the New York paper coffee cup.

import { fitInside } from "../../../src/lib/geo.js";
import { CITY, CLUB_NAME } from "../../../src/content/club.js";
import { COLOR, FONT } from "../tokens.mjs";
import { emblemPaths } from "./cards.mjs";
import { greekKey, image, svgDocument, text } from "./kit.mjs";

export const POSTER_SIZE = { width: 5400, height: 7200 };

const MARGIN = 330;
const KEY_UNIT = 30;
const CENTER = POSTER_SIZE.width / 2;

export function posterSvg({ emblem, cupLogo }) {
  const { totals, origin, width, height } = emblem;
  const inner = POSTER_SIZE.width - 2 * MARGIN;
  const fit = fitInside(width, height, { x: MARGIN + 300, y: MARGIN + 330, width: inner - 600, height: 4980 });
  const centered = (y, value, options) => text(CENTER, y, value, { anchor: "middle", ...options });

  const parts = [
    `<rect width="100%" height="100%" fill="${COLOR.paper}"/>`,
    greekKey(MARGIN, MARGIN, inner, KEY_UNIT),
    greekKey(MARGIN, POSTER_SIZE.height - MARGIN - 4 * KEY_UNIT, inner, KEY_UNIT),

    `<g transform="translate(${fit.offsetX.toFixed(1)} ${fit.offsetY.toFixed(1)}) scale(${fit.scale.toFixed(4)})" fill="none" stroke-linejoin="round" stroke-linecap="round">` +
      emblemPaths(emblem, { inkWidth: 1.5, accentWidth: 3.2, inkOpacity: 0.34 }) +
      `<circle cx="${origin[0]}" cy="${origin[1]}" r="9" fill="${COLOR.paper}" stroke="${COLOR.ink}" stroke-width="3.2"/></g>`,

    image(cupLogo, CENTER - 190, 5560, 380, 380),
    centered(6290, CLUB_NAME.toUpperCase(), { size: 300, family: FONT.display, weight: 500, spacing: 0.12 }),
    centered(6470, `${totals.runs} RUNS. ${totals.miles.toFixed(1)} MILES. ${totals.shops} COFFEE SHOPS.`, { size: 92 }),
    centered(6620, `${CITY}, ${totals.firstDate} to ${totals.lastDate}`.toUpperCase(), {
      size: 58,
      family: FONT.label,
      weight: 600,
      spacing: 0.24,
      fill: COLOR.muted,
    }),
  ];
  return svgDocument(POSTER_SIZE.width, POSTER_SIZE.height, parts.join(""));
}
