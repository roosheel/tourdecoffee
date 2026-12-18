// The coffee shops behind the run data, grouped once for every component
// that needs them (the journal map, the About figure, the coffee log).
import { groupRunsByShop } from "./lib/shops";
import { runs } from "./data";

export const shops = groupRunsByShop(runs);
