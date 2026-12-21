// Searching the shops, and the runs worth a shortcut. Pure.

const plain = (text) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Does a shop match the search text and the chosen neighborhood ("" is any)? */
export function matchesSearch(shop, { query, neighborhood }) {
  if (neighborhood && shop.neighborhood !== neighborhood) return false;
  const wanted = plain(query.trim());
  return !wanted || plain(`${shop.name} ${shop.neighborhood ?? ""}`).includes(wanted);
}

/** [{ name, count }] of shops per neighborhood, alphabetical. */
export function countNeighborhoods(shops) {
  const counts = new Map();
  for (const { neighborhood } of shops) {
    if (neighborhood) counts.set(neighborhood, (counts.get(neighborhood) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
}

/** The longest run, the shortest run and the shop visited most. */
export function recordsOf(runs, shops) {
  const longest = runs.reduce((a, b) => (b.distance > a.distance ? b : a));
  const shortest = runs.reduce((a, b) => (b.distance < a.distance ? b : a));
  const favorite = shops.reduce((a, b) => (b.runs.length > a.runs.length ? b : a));
  return [
    { name: "Longest", value: `${longest.distance.toFixed(1)} mi`, runId: longest.id },
    { name: "Shortest", value: `${shortest.distance.toFixed(1)} mi`, runId: shortest.id },
    { name: "Most visited", value: `${favorite.name}, ${favorite.runs.length}x`, runId: favorite.runs[0].id },
  ];
}

/** The middle half of all distances, rounded to whole miles: [low, high]. */
export function usualDistance(runs) {
  const sorted = runs.map((run) => run.distance).sort((a, b) => a - b);
  const at = (share) => Math.round(sorted[Math.floor(share * (sorted.length - 1))]);
  return [at(0.25), at(0.75)];
}
