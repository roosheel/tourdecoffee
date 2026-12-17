// Loads everything the build-time generators need about the club.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildEmblem } from "../../src/lib/emblem.js";
import { EMBLEM_SOUTH_UP, MEETING_POINT } from "../../src/content/club.js";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));

export async function loadClub() {
  const { runs } = await import("../../src/data.js");
  const routes = JSON.parse(readFileSync(`${ROOT}public/routes.json`, "utf8"));
  return {
    runs: [...runs].sort((a, b) => a.id - b.id), // oldest first
    routes,
    emblem: buildEmblem({ runs, routes, origin: MEETING_POINT, southUp: EMBLEM_SOUTH_UP }),
  };
}
