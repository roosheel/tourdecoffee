/**
 * Strava's image server keeps smaller copies of each photo and puts the size
 * in the file name, so the thumbnail address follows from the full one:
 * "…-1536x2048.jpg" becomes "…-384x512.jpg".
 */
export function thumbnail(url) {
  return url.replace(/-(\d+)x(\d+)\.jpg$/, (_, width, height) => {
    return `-${Math.floor(width / 4)}x${Math.floor(height / 4)}.jpg`;
  });
}
