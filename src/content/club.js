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
// The pace the group usually runs, in minutes per mile, so a new runner
// knows what to expect.
const PACE_MINUTES = 10;
export const USUAL_PACE = `${PACE_MINUTES} min/mi`;
export const TIME_ZONE = "America/New_York";

// Weekly slots. `weekday` is 0 for Sunday to 6 for Saturday. An `occasional`
// slot is marked TBD on the calendars, with its time, but is never offered as "the next
// usual run", because it does not happen every week.
export const SCHEDULE = [
  { weekday: 1, day: "Monday", time: "6:30am", hour: 6, minute: 30 },
  { weekday: 3, day: "Wednesday", time: "6:30am", hour: 6, minute: 30 },
  { weekday: 5, day: "Friday", time: "7:30am", occasional: true },
  { weekday: 0, day: "Sunday", time: "8am", occasional: true },
];

// Figures in the About section that do not come from the run data.
export const ABOUT_FIGURES = {
  frequency: { value: "3x", name: "per week" },
  groupSize: { value: "5-20", name: "runners" },
  pace: { value: `${PACE_MINUTES}:00`, name: "per mile, about" },
};

export const LINKS = {
  strava: "https://www.strava.com/clubs/tourdecoffee",
  instagram: "https://www.instagram.com/tourdecoffee_runclub/",
};

export const INSTAGRAM_HANDLE = "@tourdecoffee_runclub";

// Free key for the journal map's basemap: https://carto.com/basemaps/apikey
// It travels in every tile URL, so it is public by design; restrict it to
// this site's address in CARTO's settings. Leave empty to use OpenStreetMap.
export const CARTO_BASEMAPS_KEY = "";

// The header splits these around the logo: `side` says which half. Each is a
// section of the home page, or a page of its own when `isPage` is set.
export const NAV_ITEMS = [
{ id: "calendar", label: "Calendar", side: "left", isPage: true },
  { id: "journal", label: "Journal", side: "left" },
  { id: "stats", label: "Stats", side: "left" },
  { id: "log", label: "Coffee log", side: "right" },
  { id: "instagram", label: "Instagram", side: "right" },
  { id: "merch", label: "Merch", side: "right" },
];

// The emblem is drawn north-up, so the routes read as a map of Manhattan.
// Set to true to draw it south-up, with the downtown routes rising.
export const EMBLEM_SOUTH_UP = false;
