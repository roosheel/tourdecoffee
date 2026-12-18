// Which runs went to the same coffee shop. Pure, shared by the app and the
// build scripts.
//
// A run's `shopCoords` is where its route ended, which is near the shop but
// is not the shop: two runs to one shop can end a few blocks apart, and
// runs to different shops on one block end in the same place. So the name
// decides, and the place only helps when a run's title words the same shop
// differently ("WatchHouse 5th Ave." and "WatchHouse (Global Running Day)").

import { shopName } from "./runs.js";

// Runs that end within about 100m of each other ended in the same place.
const SAME_PLACE_DEGREES = 0.001;

// Words too common in shop names to show that two names mean one shop.
const GENERIC_WORDS = new Set(
  "the and at of for with coffee cafe kafe caffe tea bar bakery bakehouse kitchen shop house studio roasters roastery roasting company nyc ave avenue st street".split(
    " "
  )
);

const ARROW = /\s*[-—–=]*[>→]\s*/;
const PARENTHESES = /\s*\([^)]*\)/g;

/**
 * The shop a run title names, without the title's extras:
 * "Tour de Coffee turns 2 —-> WatchHouse 5th Ave." is "WatchHouse 5th Ave."
 * and "WatchHouse (Global Running Day)" is "WatchHouse".
 */
export function cleanShopName(runName) {
  const afterArrow = shopName(runName).split(ARROW).pop();
  return afterArrow.replace(PARENTHESES, "").trim();
}

/** A shop name reduced to lowercase letters and digits, for comparing. */
export function shopKey(runName) {
  return cleanShopName(runName)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const distinctiveWords = (key) =>
  key.split(" ").filter((word) => word.length > 2 && !GENERIC_WORDS.has(word));

const isSamePlace = (a, b) =>
  Math.abs(a[0] - b[0]) < SAME_PLACE_DEGREES && Math.abs(a[1] - b[1]) < SAME_PLACE_DEGREES;

const shareAWord = (keyA, keyB) => {
  const words = new Set(distinctiveWords(keyA));
  return distinctiveWords(keyB).some((word) => words.has(word));
};

/** The name most of a shop's runs use; the shortest one breaks a tie. */
function commonName(names) {
  const counts = new Map();
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts.entries()].sort(
    ([nameA, countA], [nameB, countB]) => countB - countA || nameA.length - nameB.length
  )[0][0];
}

/**
 * Group runs by the shop they went to: [{ name, coords, runs }] in
 * first-seen order. Two runs went to the same shop when their names match,
 * or when they ended in the same place and their names share a distinctive
 * word. `coords` is where the first of those runs ended.
 */
export function groupRunsByShop(runs) {
  const groups = [];
  for (const run of runs) {
    const key = shopKey(run.name);
    const group = groups.find(
      (candidate) =>
        candidate.keys.has(key) ||
        (isSamePlace(candidate.coords, run.shopCoords) &&
          [...candidate.keys].some((other) => shareAWord(other, key)))
    );
    if (group) {
      group.runs.push(run);
      group.keys.add(key);
    } else {
      groups.push({ coords: run.shopCoords, runs: [run], keys: new Set([key]) });
    }
  }
  return groups.map(({ coords, runs: visits }) => ({
    name: commonName(visits.map((visit) => cleanShopName(visit.name))),
    coords,
    runs: visits,
  }));
}
