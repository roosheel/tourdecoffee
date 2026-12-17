// Small geometry helpers. Pure functions, no DOM: the browser and the
// build scripts both import this file.

const EARTH_RADIUS_MILES = 3958.8;
const MILES_PER_DEGREE = (Math.PI * EARTH_RADIUS_MILES) / 180;
const toRadians = (degrees) => (degrees * Math.PI) / 180;

/** Great-circle distance in miles between two [lat, lng] points. */
export function distanceMiles(a, b) {
  const lat1 = toRadians(a[0]);
  const lat2 = toRadians(b[0]);
  const dLat = lat2 - lat1;
  const dLng = toRadians(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(h));
}

/**
 * Flat projection that is accurate at city scale. Returns a function from
 * [lat, lng] to [east, north] in miles, measured from `origin`.
 */
export function createProjection(origin) {
  const eastScale = Math.cos(toRadians(origin[0])) * MILES_PER_DEGREE;
  return ([lat, lng]) => [(lng - origin[1]) * eastScale, (lat - origin[0]) * MILES_PER_DEGREE];
}

function distanceToSegment(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lengthSquared;
  const clamped = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - (a[0] + clamped * dx), p[1] - (a[1] + clamped * dy));
}

/**
 * Douglas-Peucker line simplification. Drops every point that lies within
 * `tolerance` of the line it would leave behind. First and last are kept.
 */
export function simplify(points, tolerance) {
  if (points.length < 3) return points.slice();

  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];

  while (stack.length > 0) {
    const [first, last] = stack.pop();
    let farthest = -1;
    let farthestDistance = tolerance;
    for (let i = first + 1; i < last; i++) {
      const d = distanceToSegment(points[i], points[first], points[last]);
      if (d > farthestDistance) {
        farthest = i;
        farthestDistance = d;
      }
    }
    if (farthest !== -1) {
      keep[farthest] = 1;
      stack.push([first, farthest], [farthest, last]);
    }
  }

  return points.filter((_, i) => keep[i]);
}

/** Bounding box of [x, y] points: { minX, minY, maxX, maxY }. */
export function boundsOf(points) {
  const box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const [x, y] of points) {
    if (x < box.minX) box.minX = x;
    if (y < box.minY) box.minY = y;
    if (x > box.maxX) box.maxX = x;
    if (y > box.maxY) box.maxY = y;
  }
  return box;
}

/**
 * Scale and center a `width` x `height` drawing inside a box, keeping its
 * proportions. Returns { scale, offsetX, offsetY } for x' = offsetX + x * scale.
 */
export function fitInside(width, height, box) {
  const scale = Math.min(box.width / width, box.height / height);
  return {
    scale,
    offsetX: box.x + (box.width - width * scale) / 2,
    offsetY: box.y + (box.height - height * scale) / 2,
  };
}
