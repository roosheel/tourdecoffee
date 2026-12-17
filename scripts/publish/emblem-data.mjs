#!/usr/bin/env node
// Writes src/generated/emblem.json: every route, simplified and laid out
// in one frame, ready for the canvas in the opening. Runs before `vite` (see the
// predev and build scripts in package.json). The file is derived data
// and is not committed.

import { mkdirSync, writeFileSync } from "node:fs";
import { loadClub, ROOT } from "./club-data.mjs";

const { emblem } = await loadClub();
mkdirSync(`${ROOT}src/generated`, { recursive: true });
writeFileSync(`${ROOT}src/generated/emblem.json`, JSON.stringify(emblem));

const points = emblem.lines.reduce((sum, line) => sum + line.points.length / 2, 0);
console.log(`Emblem: ${emblem.lines.length} routes, ${points} points -> src/generated/emblem.json`);
