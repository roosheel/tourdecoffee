#!/usr/bin/env node
// Runs after `vite build`. From the run data it writes, into dist/:
//
//   og.png                      link preview for the home page
//   calendar/index.html         the calendar page
//   run/<id>/index.html         a page per run, with its own preview tags
//   run/<id>/card.png           that run's link preview (1200 x 630)
//   run/<id>/receipt.png        that run's story image (1080 x 1920)
//   poster/tour-de-coffee.png   the poster, 18 x 24 in at 300 dpi
//   poster/preview.png          a small copy for the merch section
//   404.html                    the app, so an unknown address still loads it
//
// Nothing here is committed. The daily Strava sync redeploys the site, so
// a new run gets its page, images and its line on the poster by itself.

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { loadClub, ROOT } from "./club-data.mjs";
import { withPageMeta } from "./pages.mjs";
import { toPng } from "./render.mjs";
import { CARD_SIZE, homeCardSvg, runCardSvg } from "./svg/cards.mjs";
import { POSTER_SIZE, posterSvg } from "./svg/poster.mjs";
import { RECEIPT_SIZE, receiptSvg } from "./svg/receipt.mjs";
import { printable } from "./svg/kit.mjs";
import { runImages, runPath, shopName } from "../../src/lib/runs.js";
import { CALENDAR_PATH } from "../../src/lib/routes.js";
import { describeWeek } from "../../src/lib/schedule.js";
import { CITY, CLUB_NAME, SCHEDULE, SITE_URL } from "../../src/content/club.js";

const DIST = `${ROOT}dist/`;
const CUP_LOGO = `${ROOT}src/assets/tdc-logo.png`;
const WORDMARK = `${ROOT}src/assets/tdc-title.png`;
const POSTER_PREVIEW_WIDTH = 900;

if (!existsSync(`${DIST}index.html`)) {
  console.error("dist/index.html is missing. Run `vite build` first (or `npm run build`).");
  process.exit(1);
}

const startedAt = Date.now();
const { runs, routes, emblem } = await loadClub();
const appHtml = readFileSync(`${DIST}index.html`, "utf8");

const write = (path, data) => {
  mkdirSync(`${DIST}${path}`.replace(/[^/]+$/, ""), { recursive: true });
  writeFileSync(`${DIST}${path}`, data);
};

// --- Home page -------------------------------------------------------------
const { totals } = emblem;
write("og.png", toPng(homeCardSvg({ emblem, wordmark: WORDMARK }), CARD_SIZE.width));
write("404.html", appHtml);
write(
  "index.html",
  withPageMeta(appHtml, {
    title: `${CLUB_NAME} | ${CITY} run club`,
    description: `We meet at the Apple Store on 5th Ave early in the morning and run to a coffee shop, almost always a new one. ${totals.runs} runs and ${totals.miles.toFixed(1)} miles so far.`,
    url: SITE_URL,
    image: `${SITE_URL}og.png`,
    imageAlt: `Line drawing of all ${totals.runs} ${CLUB_NAME} runs, which together trace the shape of Manhattan.`,
    imageSize: CARD_SIZE,
  }),
);

// The app reads a compact copy of the routes, so the full file is not published.
rmSync(`${DIST}routes.json`, { force: true });

// --- Calendar page -----------------------------------------------------------
// It has no crew photo, so it does not preload one.
const calendarHtml = appHtml.replace(/\s*<link rel="preload" as="image"[^>]*>/, "");
write(
  `${CALENDAR_PATH}index.html`,
  withPageMeta(calendarHtml, {
    title: `Calendar | ${CLUB_NAME}`,
    description: `${describeWeek(SCHEDULE)}, at the Apple Store on 5th Ave. All ${totals.runs} completed runs are on the day they were run.`,
    url: `${SITE_URL}${CALENDAR_PATH}`,
    image: `${SITE_URL}og.png`,
    imageAlt: `Line drawing of all ${totals.runs} ${CLUB_NAME} runs, which together trace the shape of Manhattan.`,
    imageSize: CARD_SIZE,
  }),
);

// --- One page, one card and one receipt per run ------------------------------
let clubMiles = 0;
let published = 0;
for (const run of runs) {
  clubMiles += run.distance;
  const route = routes[run.id];
  if (!route || route.length < 2) continue; // no GPS trace, nothing to draw

  const shop = printable(shopName(run.name));
  const images = runImages(run.id);
  write(images.card, toPng(runCardSvg({ run, route, cupLogo: CUP_LOGO }), CARD_SIZE.width));
  write(images.receipt, toPng(receiptSvg({ run, route, clubMiles, cupLogo: CUP_LOGO }), RECEIPT_SIZE.width));
  write(
    `${runPath(run.id)}index.html`,
    withPageMeta(appHtml, {
      title: `Run ${run.id}: ${shop} | ${CLUB_NAME}`,
      description: `${run.date}. ${run.distance.toFixed(1)} miles to ${shop}. Run number ${run.id} of ${CLUB_NAME}, a ${CITY} run club.`,
      url: `${SITE_URL}${runPath(run.id)}`,
      image: `${SITE_URL}${images.card}`,
      imageAlt: `Route of ${CLUB_NAME} run ${run.id} to ${shop}.`,
      imageSize: CARD_SIZE,
    }),
  );
  published++;
}

// --- Poster ----------------------------------------------------------------
const poster = posterSvg({ emblem, cupLogo: CUP_LOGO });
write("poster/tour-de-coffee.png", toPng(poster, POSTER_SIZE.width));
write("poster/preview.png", toPng(poster, POSTER_PREVIEW_WIDTH));

const seconds = ((Date.now() - startedAt) / 1000).toFixed(1);
console.log(`Published ${published} run pages with cards and receipts, the calendar page, the home preview and the poster in ${seconds}s`);
