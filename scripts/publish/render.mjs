// SVG to PNG with resvg. Fonts come from ./fonts, never from the system,
// so an image looks the same on a laptop and on the GitHub runner.

import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { FONT } from "./tokens.mjs";

const FONT_DIR = fileURLToPath(new URL("./fonts/", import.meta.url));
const fontFiles = readdirSync(FONT_DIR)
  .filter((file) => file.endsWith(".ttf"))
  .map((file) => FONT_DIR + file);

/** Render `svg` to PNG bytes, `width` pixels wide. */
export function toPng(svg, width) {
  return new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: FONT.mono },
  })
    .render()
    .asPng();
}
