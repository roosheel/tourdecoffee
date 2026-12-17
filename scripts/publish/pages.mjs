// Turns the built index.html into pages with their own title, description
// and link-preview tags. Chat apps and social sites read these tags from
// the HTML without running JavaScript, so each run needs a real file.

import { esc } from "./svg/kit.mjs";

/**
 * @param html  the built index.html
 * @param page  { title, description, url, image, imageAlt, imageSize }
 */
export function withPageMeta(html, { title, description, url, image, imageAlt, imageSize }) {
  const tags = [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Tour de Coffee" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:width" content="${imageSize.width}" />`,
    `<meta property="og:image:height" content="${imageSize.height}" />`,
    `<meta property="og:image:alt" content="${esc(imageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");

  const replaced = html
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(description)}" />`)
    .replace("</head>", () => `  ${tags}\n  </head>`);

  if (replaced === html || !replaced.includes(`og:image`)) {
    throw new Error("index.html no longer has the <title>, description or </head> this script edits");
  }
  return replaced;
}
