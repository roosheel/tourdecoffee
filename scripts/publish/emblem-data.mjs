#!/usr/bin/env node
// Writes src/generated/emblem.json, every route simplified and laid out
// in one frame for the canvas in the opening, and src/generated/routes.json,
// the routes for the journal map. Runs before `vite` (see the
// predev and build scripts in package.json). The file is derived data
// and is not committed.

import { mkdirSync, writeFileSync } from "node:fs";
import { createProjection, simplify } from "../../src/lib/geo.js";
import { encodePolyline } from "../../src/lib/polyline.js";
import { MEETING_POINT } from "../../src/content/club.js";
import { loadClub, ROOT } from "./club-data.mjs";

// About 2 m, under a pixel at the zoom the journal map opens at.
const MAP_TOLERANCE_MILES = 0.00125;

const { emblem, routes } = await loadClub();
mkdirSync(`${ROOT}src/generated`, { recursive: true });
writeFileSync(`${ROOT}src/generated/emblem.json`, JSON.stringify(emblem));

// The journal map's routes: encoded, and without points that change nothing
// on screen. This is about a quarter of the download of public/routes.json.
const project = createProjection(MEETING_POINT);
const forMap = (route) => {
  const points = route.map((latLng) => Object.assign(project(latLng), { latLng }));
  return encodePolyline(simplify(points, MAP_TOLERANCE_MILES).map((point) => point.latLng));
};
const mapRoutes = Object.fromEntries(Object.entries(routes).map(([id, route]) => [id, forMap(route)]));
writeFileSync(`${ROOT}src/generated/routes.json`, JSON.stringify(mapRoutes));

const points = emblem.lines.reduce((sum, line) => sum + line.points.length / 2, 0);
console.log(`Emblem: ${emblem.lines.length} routes, ${points} points -> src/generated/emblem.json`);
