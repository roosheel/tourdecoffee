// Hand-edited facts about the club. Plain data with no imports, so the
// build scripts in scripts/publish can read this file as well as the app.
// Run data is separate: it is generated from Strava into src/data.js.

export const CLUB_NAME = "Tour de Coffee";
export const CITY = "New York City";
export const SITE_URL = "https://roosheel.github.io/tourdecoffee/";

// Where every run starts: the Apple Store on 5th Ave. [lat, lng]
export const MEETING_POINT = [40.7638, -73.9722];
export const MEETING_PLACE = "Apple Store, 5th Ave";
// The short name, for the map label and one-line mentions. Not "the cube":
// to many New Yorkers that is the sculpture at Astor Place.
export const MEETING_SPOT = "Apple Store";
export const DIRECTIONS_URL =
  "https://www.google.com/maps/search/?api=1&query=Apple+Fifth+Avenue+New+York";
// The pace the group usually runs, in minutes per mile, so a new runner
// knows what to expect.
export const USUAL_PACE = "10 min/mi";
export const TIME_ZONE = "America/New_York";

// Weekly slots. `weekday` is 0 for Sunday to 6 for Saturday. A slot with
// no weekday (the theme runs) is listed on the page but is never offered
// as "the next usual run", because its date is not fixed.
export const SCHEDULE = [
  { weekday: 1, day: "Monday", time: "6:30am", hour: 6, minute: 30 },
  { weekday: 3, day: "Wednesday", time: "6:30am", hour: 6, minute: 30 },
  { weekday: 5, day: "Friday", time: "7:30am", hour: 7, minute: 30 },
  { day: "Select Sundays", time: "varies", theme: true },
];

export const LINKS = {
  strava: "https://www.strava.com/clubs/tourdecoffee",
  instagram: "https://www.instagram.com/tourdecoffee_runclub/",
};

export const INSTAGRAM_HANDLE = "@tourdecoffee_runclub";

// The header splits these around the logo: `side` says which half.
// `id` is a section of the home page, `path` is a page of its own.
export const NAV_ITEMS = [
  { id: "about", label: "Show up", side: "left" },
  { id: "runs", label: "Every shop", side: "left" },
  { path: "calendar/", label: "Calendar", side: "right" },
  { id: "instagram", label: "Instagram", side: "right" },
  { id: "merch", label: "Poster", side: "right" },
];

// The emblem is drawn north-up, so the routes read as a map of Manhattan.
// Set to true to draw it south-up, with the downtown routes rising.
export const EMBLEM_SOUTH_UP = false;
