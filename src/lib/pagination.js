const SLOTS = 7;

/**
 * The page numbers to show, zero-based, with null where pages are left out:
 * the first, the last and those around the current one. It is always the same
 * length, so the buttons stay put while someone clicks through.
 */
export function pageSlots(page, totalPages) {
  const all = Array.from({ length: totalPages }, (_, i) => i);
  if (totalPages <= SLOTS) return all;

  const last = totalPages - 1;
  const run = SLOTS - 2; // one end, then a gap and the other end
  if (page < run - 1) return [...all.slice(0, run), null, last];
  if (page > last - (run - 1)) return [0, null, ...all.slice(-run)];
  return [0, null, page - 1, page, page + 1, null, last];
}
