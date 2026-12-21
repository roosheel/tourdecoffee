#!/usr/bin/env node
// Builds scripts/geo/nyc.json: the shoreline and neighborhood outlines the
// site's map is drawn from. Run by hand, only to refresh the outlines:
//
//   node scripts/geo/import-nyc.mjs <folder>
//
// <folder> holds manhattan, brooklyn, queens, bronx and
// new-york-city-boroughs .geojson from github.com/codeforgermany/click_that_hood
// (public/data).

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createProjection, simplify } from "../../src/lib/geo.js";
import { MEETING_POINT } from "../../src/content/club.js";

const SHORE_TOLERANCE_MILES = 0.02;
const HOOD_TOLERANCE_MILES = 0.01;
const MIN_ISLAND_SQ_MILES = 0.01;

const folder = process.argv[2];
if (!folder) throw new Error("Usage: node scripts/geo/import-nyc.mjs <folder with the .geojson files>");

const project = createProjection(MEETING_POINT);
const read = (name) => JSON.parse(readFileSync(`${folder}/${name}.geojson`, "utf8")).features;
const outerRings = ({ type, coordinates }) =>
  (type === "Polygon" ? [coordinates] : coordinates).map((polygon) => polygon[0]);

const areaOf = (ring) =>
  Math.abs(ring.reduce((sum, [x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length];
    return sum + x * ny - nx * y;
  }, 0)) / 2;

/** [lng, lat] ring to simplified [lat, lng], five decimals (about 1 m). */
function tidy(ring, tolerance) {
  const latLng = ring.map(([lng, lat]) => [lat, lng]);
  const byMiles = new Map(latLng.map((point) => [project(point), point]));
  // A closed ring starts and ends on one point, which gives the simplifier
  // no baseline, so each half is simplified on its own.
  const miles = [...byMiles.keys()];
  const middle = miles.length >> 1;
  const kept = [
    ...simplify(miles.slice(0, middle + 1), tolerance).slice(0, -1),
    ...simplify(miles.slice(middle), tolerance),
  ];
  return kept.map((key) => byMiles.get(key).map((n) => Number(n.toFixed(5))));
}

const land = read("new-york-city-boroughs")
  .flatMap((feature) => outerRings(feature.geometry))
  .filter((ring) => areaOf(ring.map(([lng, lat]) => project([lat, lng]))) > MIN_ISLAND_SQ_MILES)
  .map((ring) => tidy(ring, SHORE_TOLERANCE_MILES));

const neighborhoods = ["manhattan", "brooklyn", "queens", "bronx"]
  .flatMap((borough) => read(borough))
  .map((feature) => ({
    name: feature.properties.name,
    rings: outerRings(feature.geometry).map((ring) => tidy(ring, HOOD_TOLERANCE_MILES)),
  }));

const out = fileURLToPath(new URL("./nyc.json", import.meta.url));
writeFileSync(out, JSON.stringify({ land, neighborhoods }));
console.log(`${land.length} land shapes, ${neighborhoods.length} neighborhoods -> ${out}`);
