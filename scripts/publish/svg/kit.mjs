// Small SVG building blocks shared by the receipt, the cards and the poster.

import { readFileSync } from "node:fs";
import { boundsOf, createProjection, fitInside, simplify } from "../../../src/lib/geo.js";
import { COLOR, FONT } from "../tokens.mjs";

export const esc = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const TYPOGRAPHIC = new Set(["\u2018", "\u2019", "\u201c", "\u201d", "\u2013", "\u2014"]);

/**
 * Strava titles carry emoji and the odd letter the bundled fonts do not
 * have. Drop what cannot be set, so no image shows an empty box.
 */
export function printable(text) {
  return [...text.normalize("NFC")]
    .map((char) => {
      if (char.codePointAt(0) <= 0xff || TYPOGRAPHIC.has(char)) return char;
      const base = char.normalize("NFD")[0]; // "ā" -> "a"
      return base.codePointAt(0) <= 0xff ? base : "";
    })
    .join("")
    .replace(/\s+/g, " ")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .trim();
}

/** Word-wrap to lines of at most `columns` characters; long words are split. */
export function wrap(text, columns) {
  const lines = [];
  let line = "";
  for (let word of text.split(" ")) {
    while (word.length > columns) {
      if (line) lines.push(line);
      lines.push(word.slice(0, columns));
      word = word.slice(columns);
      line = "";
    }
    if (!line) line = word;
    else if (line.length + 1 + word.length <= columns) line += ` ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Keep at most `max` lines; the last one ends in "..." when text was cut. */
export function clampLines(lines, max) {
  if (lines.length <= max) return lines;
  const kept = lines.slice(0, max);
  kept[max - 1] = `${kept[max - 1].replace(/[\s.,]+$/, "")}...`;
  return kept;
}

/** One line of text. `spacing` is letter-spacing in em. */
export function text(x, y, value, { size, family = FONT.mono, weight = 400, anchor = "start", fill = COLOR.ink, spacing = 0 }) {
  const tracking = spacing ? ` letter-spacing="${(spacing * size).toFixed(2)}"` : "";
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}"${tracking}>${esc(value)}</text>`;
}

export function dashedRule(x1, x2, y, { stroke = COLOR.ink, width = 2, dash = "10 8" } = {}) {
  return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
}

const imageCache = new Map();

/** A PNG or JPEG file as an <image> element, embedded as a data URI. */
export function image(file, x, y, width, height) {
  if (!imageCache.has(file)) {
    const type = file.endsWith(".png") ? "image/png" : "image/jpeg";
    imageCache.set(file, `data:${type};base64,${readFileSync(file).toString("base64")}`);
  }
  return `<image href="${imageCache.get(file)}" x="${x}" y="${y}" width="${width}" height="${height}"/>`;
}

/**
 * A Greek key band, the border on the New York paper coffee cup.
 * Drawn from (x, y) to the right for `width`, `unit` being one grid step;
 * the band is 4 units tall. Whole keys only, centered in the width.
 */
export function greekKey(x, y, width, unit, { stroke = COLOR.ink, strokeWidth = unit / 3 } = {}) {
  const period = 5 * unit;
  const count = Math.floor(width / period);
  const start = x + (width - count * period) / 2;
  const u = (n) => n * unit;
  let d = "";
  for (let i = 0; i < count; i++) {
    const x0 = start + i * period;
    d += `M${x0} ${y + u(4)}V${y}H${x0 + u(4)}V${y + u(3)}H${x0 + u(1.5)}V${y + u(1.5)}H${x0 + u(2.75)}`;
  }
  d += `M${start} ${y + u(4)}H${start + count * period}`;
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="square" stroke-linejoin="miter"/>`;
}

/**
 * One run's route, north-up, fitted into a box. Returns the SVG for the
 * line, a dashed straight line from start to finish, a ring on the start
 * and a dot on the finish.
 */
export function routeFigure(route, box, { lineWidth, markerRadius }) {
  const project = createProjection(route[0]);
  const flat = simplify(route.map(project), 0.006).map(([east, north]) => [east, -north]);
  const bounds = boundsOf(flat);
  const width = Math.max(bounds.maxX - bounds.minX, 0.01);
  const height = Math.max(bounds.maxY - bounds.minY, 0.01);
  const inset = markerRadius * 2;
  const fit = fitInside(width, height, {
    x: box.x + inset,
    y: box.y + inset,
    width: box.width - 2 * inset,
    height: box.height - 2 * inset,
  });
  const place = ([x, y]) => [
    +(fit.offsetX + (x - bounds.minX) * fit.scale).toFixed(1),
    +(fit.offsetY + (y - bounds.minY) * fit.scale).toFixed(1),
  ];
  const points = flat.map(place);
  const [start, end] = [points[0], points[points.length - 1]];
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");

  return [
    `<line x1="${start[0]}" y1="${start[1]}" x2="${end[0]}" y2="${end[1]}" stroke="${COLOR.accent}" stroke-width="${lineWidth * 0.6}" stroke-dasharray="${lineWidth * 2} ${lineWidth * 2}"/>`,
    `<path d="${d}" fill="none" stroke="${COLOR.ink}" stroke-width="${lineWidth}" stroke-linejoin="round" stroke-linecap="round"/>`,
    `<circle cx="${start[0]}" cy="${start[1]}" r="${markerRadius}" fill="${COLOR.paper}" stroke="${COLOR.ink}" stroke-width="${lineWidth * 0.8}"/>`,
    `<circle cx="${end[0]}" cy="${end[1]}" r="${markerRadius}" fill="${COLOR.accent}" stroke="${COLOR.paper}" stroke-width="${lineWidth * 0.6}"/>`,
  ].join("");
}

/** "MON + WED 6:30AM" style lines, one per start time, from the schedule. */
export function scheduleLines(schedule) {
  const byTime = new Map();
  for (const slot of schedule.filter((s) => Number.isInteger(s.weekday))) {
    byTime.set(slot.time, [...(byTime.get(slot.time) ?? []), slot.day.slice(0, 3)]);
  }
  return [...byTime].map(([time, days]) => `${days.join(" + ")} ${time}`.toUpperCase());
}

export const svgDocument = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
