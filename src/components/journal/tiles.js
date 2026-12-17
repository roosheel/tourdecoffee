import { CARTO_BASEMAPS_KEY } from "../../content/site";

// CARTO's light basemap suits the page best, but since September 2026 it
// stamps "API key required" on every tile requested without a key. With a
// key in src/content/site.js the map uses CARTO; without one it falls back
// to OpenStreetMap's standard tiles, shown in grayscale (see Journal.css).

const OSM_CREDIT = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const CARTO = {
  url: `https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=${CARTO_BASEMAPS_KEY}`,
  attribution: `${OSM_CREDIT} &copy; <a href="https://carto.com/attributions">CARTO</a>`,
  className: "",
};

const OSM = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: OSM_CREDIT,
  className: "map-tiles--grayscale",
};

export const TILES = CARTO_BASEMAPS_KEY ? CARTO : OSM;
