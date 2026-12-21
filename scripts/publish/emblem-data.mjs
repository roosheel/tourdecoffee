#!/usr/bin/env node
// Writes src/generated/emblem.json (every route, simplified and laid out in
// one frame), src/generated/atlas.json (the city under them, in the same
// frame) and src/generated/neighborhoods.json (where each run ended). Runs before `vite` (see the
// predev and build scripts in package.json). They are derived data
// and are not committed.

import { mkdirSync, writeFileSync } from "node:fs";
import { loadClub, ROOT } from "./club-data.mjs";

const { emblem, atlas } = await loadClub();
mkdirSync(`${ROOT}src/generated`, { recursive: true });
writeFileSync(`${ROOT}src/generated/emblem.json`, JSON.stringify(emblem));
const { neighborhoodOf, ...map } = atlas;
writeFileSync(`${ROOT}src/generated/atlas.json`, JSON.stringify(map));
writeFileSync(`${ROOT}src/generated/neighborhoods.json`, JSON.stringify(neighborhoodOf));

const points = emblem.lines.reduce((sum, line) => sum + line.points.length / 2, 0);
console.log(`Emblem: ${emblem.lines.length} routes, ${points} points -> src/generated/emblem.json`);
