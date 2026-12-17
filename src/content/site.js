// Site content that depends on image files. Everything else about the
// club is in ./club.js, which this file re-exports for convenience.

import crewAtTheCube from "../assets/tdc-crew.jpg";

export * from "./club.js";

// The crew photos that open the home page. Add a photo here and it joins
// the rotation. Photos of 2000px or more look best. The frame is upright on
// a phone and wide on a laptop, so keep the people inside the middle 70% of
// the width. `position` is the CSS object-position that keeps them in frame
// when the photo is cropped: this one holds the bottom edge, where they sit.
export const CREW_PHOTOS = [
  {
    src: crewAtTheCube,
    alt: "The Tour de Coffee crew on the steps of the Apple Store cube on 5th Ave before a morning run",
    position: "48% 90%",
  },
];
