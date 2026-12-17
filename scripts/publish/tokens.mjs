// Reads the design tokens from src/styles/tokens.css, so generated images
// use the same palette as the site and follow it when it changes.

import { readFileSync } from "node:fs";
import { ROOT } from "./club-data.mjs";

const css = readFileSync(`${ROOT}src/styles/tokens.css`, "utf8");
const tokens = Object.fromEntries(
  [...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].reverse().map(([, name, value]) => [name, value.trim()]),
);

/** token("accent") -> "#e8913a". Throws on an unknown name. */
export function token(name) {
  if (!(name in tokens)) throw new Error(`Unknown design token --${name}`);
  return tokens[name];
}

export const COLOR = {
  paper: token("paper"),
  panel: token("panel"),
  ink: token("ink"),
  inkSoft: token("ink-soft"),
  muted: token("muted"),
  rule: token("rule"),
  accent: token("accent"),
  accentInk: token("accent-ink"),
};

// Family names as stored inside the TTF files in ./fonts.
export const FONT = { mono: "Courier Prime", display: "Bodoni Moda", label: "Montserrat" };
