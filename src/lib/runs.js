// Naming, linking and small facts about single runs. Pure, shared by the
// app and the build scripts.

import { distanceMiles } from "./geo.js";

const TITLE_PREFIX = /^Tour de Coffee:\s*/i;

/**
 * Strava titles read "Tour de Coffee: Harbour Kafe". On a Tour de Coffee
 * page the prefix is noise, so it is dropped. Titles in any other form
 * ("Tour de Coffee turns 2 ...") are kept whole.
 */
export function shopName(runName) {
  return runName.replace(TITLE_PREFIX, "");
}

/** Site-relative path of a run's own page, for example "run/156/". */
export function runPath(runId) {
  return `run/${runId}/`;
}

/** Run id from a location path such as "/tourdecoffee/run/156/", or null. */
export function runIdFromPath(pathname) {
  const match = /\/run\/(\d+)\/?$/.exec(pathname);
  return match ? Number(match[1]) : null;
}

/** Site-relative paths of the two images generated for each run. */
export function runImages(runId) {
  return { card: `${runPath(runId)}card.png`, receipt: `${runPath(runId)}receipt.png` };
}

/**
 * How far the run wandered. `straightMiles` is the direct distance from
 * where the GPS trace starts to where it ends; `ratio` is miles run per
 * straight-line mile, or null when the two ends are too close to compare.
 */
export function detour(run, route) {
  if (!route || route.length < 2) return { straightMiles: null, ratio: null };
  const straightMiles = distanceMiles(route[0], route[route.length - 1]);
  return {
    straightMiles,
    ratio: straightMiles >= 0.05 ? run.distance / straightMiles : null,
  };
}
