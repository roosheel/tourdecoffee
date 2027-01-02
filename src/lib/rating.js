export const CUPS = 5;
const MAX_RATING = 10;

/** How full each cup is, 0 to 1, for a rating out of ten. 8.5 is four cups and a quarter. */
export function cupLevels(rating) {
  const cups = (rating / MAX_RATING) * CUPS;
  return Array.from({ length: CUPS }, (_, i) => Math.min(1, Math.max(0, cups - i)));
}

/** A rating as it is shown: one decimal, and none when it is whole. */
export const formatRating = (rating) => String(Math.round(rating * 10) / 10);
