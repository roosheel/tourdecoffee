// The opening's timeline. One scroll distance drives two beats: an iris
// closes the crew photo onto the meeting point, then every route is drawn
// from it. This module is the arithmetic only; Opening.jsx applies it.

export const clamp01 = (value) => Math.min(1, Math.max(0, value));

// Each beat as a share of the scroll distance. They overlap, so the first
// routes leave the cube while the iris is still closing on it. The drawing
// ends a little early, so the finished emblem holds before the page moves on.
export const IRIS_BEAT = { start: 0, end: 0.42 };
export const DRAW_BEAT = { start: 0.3, end: 0.94 };

/** How far through one beat the scroll is: 0 before it starts, 1 after it ends. */
export function beatProgress(progress, { start, end }) {
  return clamp01((progress - start) / (end - start));
}

/**
 * How far the page has scrolled through a pinned track: 0 when the track's
 * top meets the top of the viewport, 1 when the pinned stage is released.
 * `top` is the track's distance from the top of the viewport.
 */
export function trackProgress(top, trackHeight, stageHeight) {
  const distance = trackHeight - stageHeight;
  return distance > 0 ? clamp01(-top / distance) : 0;
}

/** Radius of the smallest circle centered on (x, y) that covers a width by height box. */
export function coverRadius(x, y, width, height) {
  return Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
}

/**
 * Iris radius at `t` (0 open, 1 closed). It moves fast at first, so the
 * first pixels of scroll already cut the corners, and slows as it lands.
 */
export function irisRadius(t, openRadius, closedRadius) {
  return closedRadius + (openRadius - closedRadius) * (1 - clamp01(t)) ** 1.6;
}
