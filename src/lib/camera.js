// Where the atlas looks. A view is { x, y, scale }: the drawing-unit point
// at the middle of the frame, and pixels per drawing unit. Pure arithmetic.

import { boundsOf } from "./geo.js";

/** [x0, y0, x1, y1, ...] as [[x0, y0], [x1, y1], ...]. */
const pairs = (flat) => {
  const points = [];
  for (let i = 0; i < flat.length; i += 2) points.push([flat[i], flat[i + 1]]);
  return points;
};

/**
 * The view that shows every line whole inside a width x height frame, with
 * `padding` px around it. `maxScale` keeps a one-mile run from filling the frame.
 */
export function viewOf(lines, { width, height, padding, maxScale }) {
  const box = boundsOf(lines.flatMap(pairs));
  const room = (side) => Math.max(1, side - 2 * padding);
  return {
    x: (box.minX + box.maxX) / 2,
    y: (box.minY + box.maxY) / 2,
    scale: Math.min(
      maxScale,
      room(width) / Math.max(1, box.maxX - box.minX),
      room(height) / Math.max(1, box.maxY - box.minY)
    ),
  };
}

/** The view `t` (0 to 1) of the way between two. Scale moves by ratio, so zooming feels even. */
export function between(from, to, t) {
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    scale: from.scale * (to.scale / from.scale) ** t,
  };
}

export const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = (t) => 1 - (1 - t) ** 3;
