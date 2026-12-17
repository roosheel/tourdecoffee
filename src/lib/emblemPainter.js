// Draws emblem lines on a 2D canvas, a few segments at a time, so the
// routes can appear in the order they were run. Canvas calls only: the
// caller decides how much of the drawing to show and when.

const INK_WIDTH_PX = 1;
const ACCENT_WIDTH_PX = 2;
const INK_ALPHA = 0.32;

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

/**
 * A painter bound to one canvas. `paint(count)` shows the first `count`
 * segments: going forward it adds strokes, going back it clears and redraws.
 * `fit(cssWidth, pixelRatio)` sizes the bitmap to the canvas's CSS box and
 * repaints. The newest run is the one line drawn in `accent`.
 */
export function createEmblemPainter(canvas, emblem, { ink, accent }) {
  const ctx = canvas.getContext("2d");
  const index = indexSegments(emblem);
  const lastLine = emblem.lines.length - 1;
  let scale = 1;
  let drawn = 0;

  const styleFor = (line) =>
    line === lastLine
      ? { color: accent, width: ACCENT_WIDTH_PX / scale, alpha: 1 }
      : { color: ink, width: INK_WIDTH_PX / scale, alpha: INK_ALPHA };

  /** Returns the number of the line the drawing has reached. */
  const paint = (count) => {
    const target = Math.min(index.total, Math.max(0, Math.round(count)));
    if (target < drawn) {
      ctx.clearRect(0, 0, emblem.width, emblem.height);
      drawn = 0;
    }
    paintSegments(ctx, emblem, index, drawn, target, styleFor);
    drawn = target;
    return lineAt(index, Math.max(0, drawn - 1));
  };

  const fit = (cssWidth, pixelRatio) => {
    if (cssWidth === 0) return;
    scale = cssWidth / emblem.width;
    // Setting the size clears the bitmap, so everything is drawn again.
    canvas.width = Math.round(emblem.width * scale * pixelRatio);
    canvas.height = Math.round(emblem.height * scale * pixelRatio);
    ctx.setTransform(scale * pixelRatio, 0, 0, scale * pixelRatio, 0, 0);
    const restore = drawn;
    drawn = 0;
    paint(restore);
  };

  return { total: index.total, paint, fit };
}
