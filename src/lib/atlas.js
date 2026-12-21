// The city under the routes: shoreline, park and neighborhood names in the
// emblem's own drawing units, and the neighborhood each run ended in.
// Pure; runs at build time (scripts/publish/emblem-data.mjs).

import { boundsOf, distanceMiles } from "./geo.js";

const PARK = "Central Park";
// Land is kept this far outside the drawing, in drawing units, so the map
// can pan to an edge without the shoreline ending in view.
const MARGIN = 900;

/** Ray casting: is `point` inside `ring`? Both in [lat, lng]. */
export function isInside([lat, lng], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [latA, lngA] = ring[i];
    const [latB, lngB] = ring[j];
    if (latA > lat !== latB > lat && lng < ((lngB - lngA) * (lat - latA)) / (latB - latA) + lngA) {
      inside = !inside;
    }
  }
  return inside;
}

/**
 * Name of the neighborhood that contains `point`. Traces that end on a pier
 * or in a gap between outlines take the nearest one within `reachMiles`.
 */
export function neighborhoodAt(point, neighborhoods, reachMiles = 0.3) {
  const home = neighborhoods.find(({ rings }) => rings.some((ring) => isInside(point, ring)));
  if (home) return home.name;

  let nearest = null;
  let nearestMiles = reachMiles;
  for (const { name, rings } of neighborhoods) {
    for (const vertex of rings.flat()) {
      const miles = distanceMiles(point, vertex);
      if (miles < nearestMiles) [nearest, nearestMiles] = [name, miles];
    }
  }
  return nearest;
}

/** Middle of a neighborhood's largest outline, for its label. */
function labelPoint(rings) {
  const ring = rings.reduce((a, b) => (b.length > a.length ? b : a));
  const box = boundsOf(ring);
  return [(box.minX + box.maxX) / 2, (box.minY + box.maxY) / 2];
}

/**
 * @param runs    run list
 * @param toUnits [lat, lng] to drawing units, from buildEmblem
 * @param frame   { width, height } of the drawing
 * @param nyc     { land, neighborhoods } from scripts/geo/nyc.json
 */
export function buildAtlas({ runs, toUnits, frame, nyc }) {
  const isNear = ([x, y]) =>
    x > -MARGIN && y > -MARGIN && x < frame.width + MARGIN && y < frame.height + MARGIN;
  const draw = (rings) =>
    rings
      .map((ring) => ring.map(toUnits))
      .filter((ring) => ring.some(isNear))
      .map((ring) => ring.flat());
  const park = nyc.neighborhoods.find(({ name }) => name === PARK);

  return {
    land: draw(nyc.land),
    park: park ? draw(park.rings) : [],
    places: nyc.neighborhoods
      .map(({ name, rings }) => ({ name, at: toUnits(labelPoint(rings)) }))
      .filter(({ at }) => isNear(at)),
    neighborhoodOf: Object.fromEntries(
      runs.map((run) => [run.id, neighborhoodAt(run.shopCoords, nyc.neighborhoods)])
    ),
  };
}
