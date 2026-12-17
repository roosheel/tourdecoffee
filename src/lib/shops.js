// Runs that end within about 100m of each other count as the same shop.
const SAME_SHOP_DEGREES = 0.001;

const isSameSpot = (a, b) =>
  Math.abs(a[0] - b[0]) < SAME_SHOP_DEGREES && Math.abs(a[1] - b[1]) < SAME_SHOP_DEGREES;

/** Group runs by destination: [{ coords, runs: [...] }] in first-seen order. */
export function groupRunsByShop(runs) {
  const groups = [];
  for (const run of runs) {
    const group = groups.find((g) => isSameSpot(g.coords, run.shopCoords));
    if (group) group.runs.push(run);
    else groups.push({ coords: run.shopCoords, runs: [run] });
  }
  return groups;
}
