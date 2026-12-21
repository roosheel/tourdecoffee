// Draws the atlas on a 2D canvas: land, every route as a faint line, and
// the chosen runs in the accent color. Canvas calls only; the hook that
// owns the canvas decides the view and how much of the route to show.

const LABEL_GAP = 10;

function trace(ctx, flat) {
  ctx.moveTo(flat[0], flat[1]);
  for (let i = 2; i < flat.length; i += 2) ctx.lineTo(flat[i], flat[i + 1]);
}

const pathOf = (flats, close) => {
  const path = new Path2D();
  for (const flat of flats) {
    trace(path, flat);
    if (close) path.closePath();
  }
  return path;
};

/** The first `share` (0 to 1) of a line, by length. */
export function partOf(flat, share) {
  if (share >= 1) return flat;
  let total = 0;
  const lengths = [];
  for (let i = 2; i < flat.length; i += 2) {
    const length = Math.hypot(flat[i] - flat[i - 2], flat[i + 1] - flat[i - 1]);
    lengths.push(length);
    total += length;
  }
  let left = total * Math.max(0, share);
  const part = [flat[0], flat[1]];
  for (let s = 0; s < lengths.length && left > 0; s++) {
    const t = Math.min(1, left / (lengths[s] || 1));
    const i = 2 * s;
    part.push(flat[i] + (flat[i + 2] - flat[i]) * t, flat[i + 1] + (flat[i + 3] - flat[i + 1]) * t);
    left -= lengths[s];
  }
  return part;
}

const overlaps = (a, b) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** `theme` holds the colors { ink, paper, land, park, muted, accent } and `font`, a font family. */
export function createAtlasPainter(canvas, { emblem, atlas, meetingSpot, theme }) {
  const ctx = canvas.getContext("2d");
  const land = pathOf(atlas.land, true);
  const park = pathOf(atlas.park, true);
  const allRoutes = pathOf(emblem.lines.map((line) => line.points), false);
  let size = { width: 0, height: 0, ratio: 1 };

  const fit = (width, height, ratio) => {
    size = { width, height, ratio };
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  };

  /**
   * @param view   { x, y, scale }
   * @param lines  chosen routes, flat points
   * @param share  how much of each chosen route is drawn, 0 to 1
   * @param label  the shop's name, shown where the last chosen route ends
   */
  const paint = ({ view, lines, share, label }) => {
    const { width, height, ratio } = size;
    if (!width) return;
    const toPx = ([x, y]) => [width / 2 + (x - view.x) * view.scale, height / 2 + (y - view.y) * view.scale];

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = theme.paper;
    ctx.fillRect(0, 0, width, height);

    // Drawing units from here.
    const [left, top] = toPx([0, 0]);
    ctx.setTransform(view.scale * ratio, 0, 0, view.scale * ratio, left * ratio, top * ratio);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.fillStyle = theme.land;
    ctx.fill(land);
    ctx.fillStyle = theme.park;
    ctx.fill(park);
    ctx.strokeStyle = theme.ink;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 1 / view.scale;
    ctx.stroke(allRoutes);
    ctx.globalAlpha = 1;

    const drawn = lines.map((line) => partOf(line, share));
    const route = pathOf(drawn, false);
    ctx.strokeStyle = theme.paper;
    ctx.lineWidth = 7 / view.scale;
    ctx.stroke(route);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 3.5 / view.scale;
    ctx.stroke(route);

    // Pixels from here: marks and names keep one size at every zoom.
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const taken = [];
    ctx.textBaseline = "middle";

    const name = (text, [x, y], bold) => {
      ctx.font = `${bold ? 600 : 500} ${bold ? 13 : 11}px ${theme.font}`;
      const textWidth = ctx.measureText(text).width;
      const box = { width: textWidth + 10, height: 22, y: y - 11 };
      const right = x + LABEL_GAP;
      box.x = right + box.width < width - 6 ? right : x - LABEL_GAP - box.width;
      if (taken.some((other) => overlaps(other, box))) box.y += box.y > height / 2 ? -24 : 24;
      ctx.fillStyle = theme.paper;
      ctx.fillRect(box.x, box.y, box.width, box.height);
      ctx.fillStyle = theme.ink;
      ctx.textAlign = "left";
      ctx.fillText(text, box.x + 5, box.y + box.height / 2 + 0.5);
      taken.push(box);
    };

    const start = toPx(emblem.origin);
    const tips = drawn.map((line) => toPx(line.slice(-2)));
    for (const [x, y] of tips) {
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, 2 * Math.PI);
      ctx.fillStyle = theme.ink;
      ctx.fill();
      taken.push({ x: x - 8, y: y - 8, width: 16, height: 16 });
    }
    ctx.beginPath();
    ctx.arc(start[0], start[1], 5, 0, 2 * Math.PI);
    ctx.fillStyle = theme.paper;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = theme.ink;
    ctx.stroke();

    if (share >= 1 && label && tips.length) name(label, tips[tips.length - 1], true);
    name(meetingSpot, start, false);

    // Neighborhood names go wherever there is still room.
    ctx.font = `500 11px ${theme.font}`;
    ctx.textAlign = "center";
    ctx.fillStyle = theme.muted;
    for (const place of atlas.places) {
      const [x, y] = toPx(place.at);
      const textWidth = ctx.measureText(place.name).width;
      const box = { x: x - textWidth / 2 - 8, y: y - 12, width: textWidth + 16, height: 24 };
      const isWhole = box.x > 0 && box.y > 0 && box.x + box.width < width && box.y + box.height < height;
      if (!isWhole || taken.some((other) => overlaps(other, box))) continue;
      ctx.strokeStyle = theme.land;
      ctx.lineWidth = 3;
      ctx.strokeText(place.name, x, y);
      ctx.fillText(place.name, x, y);
      taken.push(box);
    }
  };

  return { fit, paint };
}
