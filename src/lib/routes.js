// The site's pages. Each address is a real HTML file on the server (see
// scripts/publish); the app reads the address to decide which page to show.

export const CALENDAR_PATH = "calendar/";

/**
 * "calendar" for the calendar page, "home" for everything else. A run
 * address (run/156/) is the home page with that run selected.
 */
export function viewFromPath(pathname) {
  return /\/calendar\/?$/.test(pathname) ? "calendar" : "home";
}

/**
 * Link to a section of the home page. On the home page it is a plain
 * anchor; from another page it leads back to the home page first.
 */
export function sectionHref(id, view, base) {
  return view === "home" ? `#${id}` : `${base}#${id}`;
}

/** Link for a menu item: its own page (calendar/), or a home page section. */
export function menuHref(item, view, base) {
  return item.isPage ? `${base}${item.id}/` : sectionHref(item.id, view, base);
}
