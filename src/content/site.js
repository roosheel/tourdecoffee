// Site content that depends on image files. Everything else about the
// club is in ./club.js, which this file re-exports for convenience.

import crewAtTheCube from "../assets/tdc-crew.jpg";
import crewAtTheCubeAvif from "../assets/tdc-crew.avif";
import instagramPosts from "../instagram-data";
import { NAV_ITEMS } from "./club.js";

export * from "./club.js";

// One photo is not a feed. The Instagram section and its menu link appear
// once src/instagram-data.js holds enough posts to fill a row.
const MIN_INSTAGRAM_POSTS = 3;
export const SHOW_INSTAGRAM = instagramPosts.length >= MIN_INSTAGRAM_POSTS;

/** The menu, without sections that are not on the page. */
export const MENU_ITEMS = NAV_ITEMS.filter((item) => item.id !== "instagram" || SHOW_INSTAGRAM);

// The crew photos that open the home page. Add a photo here and it joins
// the rotation. Photos of 2000px or more look best. The frame is upright on
// a phone and wide on a laptop, so keep the people inside the middle 70% of
// the width. `position` is the CSS object-position that keeps them in frame
// when the photo is cropped. `avif` is an optional smaller copy of the same
// photo; index.html preloads the first one. This one stays near the bottom edge, where they sit.
export const CREW_PHOTOS = [
  {
    src: crewAtTheCube,
    avif: crewAtTheCubeAvif,
    alt: "The Tour de Coffee crew on the steps of the Apple Store on 5th Ave before a morning run",
    position: "47% 88%",
  },
];
