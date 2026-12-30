// The emblem: every run the club has logged, drawn in one frame around the
// meeting point. This module builds the drawing's data; it does not draw.
// The canvas in the opening, the poster and the preview images all read its output.

import { boundsOf, createProjection, simplify } from "./geo.js";
import { groupRunsByShop } from "./shops.js";

// One drawing unit is 1/200 of a mile (about 8 m), so coordinates are
// small integers and the JSON stays compact.
const UNITS_PER_MILE = 200;
// Points closer than about 20 m to the simplified line are dropped.
const SIMPLIFY_MILES = 0.012;
const PADDING_UNITS = 40;
// The share of the miles at each side that does not count when finding the
// middle, so one very long run cannot pull the drawing off center.
const OUTLIER_SHARE = 0.01;

/** The x halfway between the left and right edges of nearly all the miles. */
export function middleX(lines) {
  const pieces = [];
  for (const points of lines) {
    for (let i = 2; i < points.length; i += 2) {
      const [x1, y1, x2, y2] = points.slice(i - 2, i + 2);
      pieces.push({ x: (x1 + x2) / 2, length: Math.hypot(x2 - x1, y2 - y1) });
    }
  }
  if (pieces.length === 0) return 0;
  pieces.sort((a, b) => a.x - b.x);
  const total = pieces.reduce((sum, piece) => sum + piece.length, 0);
  const xAt = (share) => {
    let covered = 0;
    return pieces.find((piece) => (covered += piece.length) >= share * total)?.x ?? pieces.at(-1).x;
  };
  return Math.round((xAt(OUTLIER_SHARE) + xAt(1 - OUTLIER_SHARE)) / 2);
}

/**
 * @param runs     run list from src/data.js (any order)
 * @param routes   { [runId]: [[lat, lng], ...] } from public/routes.json
 * @param origin   [lat, lng] of the meeting point
 * @param southUp  draw with south at the top. Most runs head downtown, so
 *                 south-up makes the routes rise from the meeting point.
 */
export function buildEmblem({ runs, routes, origin, southUp = false }) {
  const project = createProjection(origin);
  const flip = southUp ? -1 : 1;
  // Screen space: x grows right, y grows down. North-up puts north at the top.
  const toScreen = (latLng) => {
    const [east, north] = project(latLng);
    return [flip * east, -flip * north];
  };

  const inDateOrder = [...runs].sort((a, b) => a.id - b.id);
  let cumulativeMiles = 0;
  const lines = [];
  for (const run of inDateOrder) {
    cumulativeMiles += run.distance;
    const route = routes[run.id];
    if (!route || route.length < 2) continue;
    lines.push({
      id: run.id,
      date: run.date,
      miles: Number(cumulativeMiles.toFixed(1)),
      points: simplify(route.map(toScreen), SIMPLIFY_MILES),
    });
  }

  const box = boundsOf([...lines.flatMap((line) => line.points), [0, 0]]);
  const toUnits = ([x, y]) => [
    Math.round((x - box.minX) * UNITS_PER_MILE) + PADDING_UNITS,
    Math.round((y - box.minY) * UNITS_PER_MILE) + PADDING_UNITS,
  ];
  // Each line's points are flattened to [x0, y0, x1, y1, ...].
  const flatLines = lines.map((line) => ({ ...line, points: line.points.flatMap(toUnits) }));

  return {
    width: Math.round((box.maxX - box.minX) * UNITS_PER_MILE) + 2 * PADDING_UNITS,
    height: Math.round((box.maxY - box.minY) * UNITS_PER_MILE) + 2 * PADDING_UNITS,
    origin: toUnits([0, 0]),
    middleX: middleX(flatLines.map((line) => line.points)),
    southUp,
    totals: {
      runs: runs.length,
      miles: Number(cumulativeMiles.toFixed(1)),
      shops: groupRunsByShop(runs).length,
      firstDate: inDateOrder[0]?.date ?? "",
      lastDate: inDateOrder[inDateOrder.length - 1]?.date ?? "",
    },
    lines: flatLines,
  };
}

/** SVG path data for one emblem line. */
export function linePath(points) {
  let d = `M${points[0]} ${points[1]}`;
  for (let i = 2; i < points.length; i += 2) d += `L${points[i]} ${points[i + 1]}`;
  return d;
}
