// The coffee shops behind the run data, ready for the page: newest first,
// each with its neighborhood and links.
import { groupRunsByShop } from "./lib/shops";
import neighborhoodOf from "./generated/neighborhoods.json";
import { runs } from "./data";

const firstOf = (visits, field) => visits.find((visit) => visit[field])?.[field] ?? "";

export const shops = groupRunsByShop(runs).map((shop) => ({
  ...shop,
  neighborhood: neighborhoodOf[shop.runs[0].id],
  // Links are written on single runs, so any visit's link serves the shop.
  instagram: firstOf(shop.runs, "ig"),
  website: firstOf(shop.runs, "website"),
}));
