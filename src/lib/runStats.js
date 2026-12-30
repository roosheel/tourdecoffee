import { groupRunsByShop } from "./shops.js";

const TOP_N = 5;

/** Seconds as "52 min", or "1 hr 4 min" from an hour up. */
export function formatDuration(seconds) {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} hr ${minutes % 60} min`;
}

/**
 * Records and rankings for the stats section, derived from the run list.
 * Totals (runs, miles, shops) are shown elsewhere and are not repeated here.
 */
export function summarizeRuns(runs) {
  const totalMiles = runs.reduce((sum, run) => sum + run.distance, 0);
  const totalTime = runs.reduce((sum, run) => sum + run.movingTime, 0);
  const shops = groupRunsByShop(runs);

  const hoodCounts = new Map();
  for (const run of runs) {
    if (run.hood) hoodCounts.set(run.hood, (hoodCounts.get(run.hood) ?? 0) + 1);
  }

  return {
    avgDistance: (totalMiles / runs.length).toFixed(1),
    avgTime: formatDuration(totalTime / runs.length),
    longest: runs.reduce((best, run) => (run.distance > best.distance ? run : best)),
    mostVisited: shops
      .map((shop) => ({ name: shop.name, count: shop.runs.length }))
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
