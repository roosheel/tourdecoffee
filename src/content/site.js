// Hand-edited site content: links, navigation and hero photos.
// Run data is generated separately (see src/data.js and `npm run sync`).

import crewAtTheCube from "../assets/tdc-crew.jpg";

export const LINKS = {
  strava: "https://www.strava.com/clubs/tourdecoffee",
  instagram: "https://www.instagram.com/tourdecoffee_runclub/",
};

export const INSTAGRAM_HANDLE = "@tourdecoffee_runclub";

// Free key for the journal map's basemap: https://carto.com/basemaps/apikey
// It travels in every tile URL, so it is public by design; restrict it to
// this site's address in CARTO's settings. Leave empty to use OpenStreetMap.
export const CARTO_BASEMAPS_KEY = "";

// The header splits these around the logo: `side` says which half.
export const NAV_ITEMS = [
  { id: "about", label: "About", side: "left" },
  { id: "schedule", label: "Schedule", side: "left" },
  { id: "journal", label: "Journal", side: "left" },
  { id: "stats", label: "Stats", side: "left" },
  { id: "log", label: "Coffee log", side: "right" },
  { id: "instagram", label: "Instagram", side: "right" },
  { id: "merch", label: "Merch", side: "right" },
];

// Hero slideshow. Add a photo here and it joins the rotation. Wide photos
// of 2000px or more look best. `position` is the CSS object-position that
// keeps the subject in frame when the photo is cropped to the screen.
export const HERO_SLIDES = [
  {
    src: crewAtTheCube,
    alt: "The Tour de Coffee crew on the steps of the Apple Store cube on 5th Ave before a morning run",
    position: "50% 68%",
  },
];
