// Draws emblem lines on a 2D canvas, a few segments at a time, so the
// routes can appear in the order they were run. Pure canvas calls: the
// caller owns the canvas, its size and the animation clock.

/** Total number of segments, and the running total at the end of each line. */
export function indexSegments(emblem) {
  let total = 0;
  const ends = emblem.lines.map((line) => (total += line.points.length / 2 - 1));
  return { total, ends };
}

/** The line that segment number `segment` belongs to. */
export function lineAt(index, segment) {
  const position = index.ends.findIndex((end) => segment < end);
  return position === -1 ? index.ends.length - 1 : position;
}

/**
 * Stroke segments [from, to) of the whole drawing. `styleFor(lineNumber)`
 * returns { color, width, alpha } with width in emblem units. The context
 * must already be scaled so that one emblem unit maps to the right size.
 */
export function paintSegments(ctx, emblem, index, from, to, styleFor) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  let lineStart = 0;
  for (let i = 0; i < emblem.lines.length && lineStart < to; i++) {
    const lineEnd = index.ends[i];
    const first = Math.max(from, lineStart);
    const last = Math.min(to, lineEnd);
    if (first < last) {
      const { points } = emblem.lines[i];
      const style = styleFor(i);
      let p = (first - lineStart) * 2;
      ctx.beginPath();
      ctx.moveTo(points[p], points[p + 1]);
      for (let s = first; s < last; s++) {
        p += 2;
        ctx.lineTo(points[p], points[p + 1]);
      }
      ctx.strokeStyle = style.color;
      ctx.lineWidth = style.width;
      ctx.globalAlpha = style.alpha;
      ctx.stroke();
    }
    lineStart = lineEnd;
  }
  ctx.globalAlpha = 1;
}
