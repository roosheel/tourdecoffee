import { groupRunsByShop } from "./shops";

const TOP_N = 5;

/** Club-wide numbers for the stats section, derived from the run list. */
export function summarizeRuns(runs) {
  const totalMiles = runs.reduce((sum, run) => sum + run.distance, 0);
  const byDistance = [...runs].sort((a, b) => b.distance - a.distance);
  const shops = groupRunsByShop(runs);

  const hoodCounts = new Map();
  for (const run of runs) {
    if (run.hood) hoodCounts.set(run.hood, (hoodCounts.get(run.hood) ?? 0) + 1);
  }

  return {
    totalRuns: runs.length,
    totalMiles: totalMiles.toFixed(0),
    avgDistance: (totalMiles / runs.length).toFixed(1),
    uniqueShops: shops.length,
    longest: byDistance[0],
    shortest: byDistance[byDistance.length - 1],
    mostVisited: shops
      .map((shop) => ({ name: shop.runs[0].name, count: shop.runs.length }))
      .sort((a, b) => b.count - a.count)
      .slice(0, TOP_N),
    topRated: runs
      .filter((run) => run.stars > 0)
      .sort((a, b) => b.stars - a.stars)
      .slice(0, TOP_N),
    topHoods: [...hoodCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, TOP_N)
      .map(([name, count]) => ({ name, count })),
  };
}
