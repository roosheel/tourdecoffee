// Site content that depends on image files. Everything else about the
// club is in ./club.js, which this file re-exports for convenience.

import crewAtTheCube from "../assets/tdc-crew.jpg";

export * from "./club.js";

// Photo band under the hero. Add a photo here and it joins the rotation.
// Wide photos of 2000px or more look best. `position` is the CSS
// object-position that keeps the subject in frame when the photo is cropped.
export const CREW_PHOTOS = [
  {
    src: crewAtTheCube,
    alt: "The Tour de Coffee crew on the steps of the Apple Store cube on 5th Ave before a morning run",
    position: "50% 68%",
  },
];
