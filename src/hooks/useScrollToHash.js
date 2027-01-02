import { useEffect } from "react";

const SETTLE_MS = 3000;

/**
 * Scrolls to the section named in the address (#merch) when a page opens.
 * The browser cannot do this itself, because the section does not exist
 * until the app has rendered. Sections above the target can still grow
 * while they load, so the target is held in place until the page settles
 * or the visitor starts to scroll.
 */
export function useScrollToHash() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id || !document.getElementById(id)) return undefined;

    // Looked up each time: the journal's placeholder is replaced when it loads.
    const hold = () => document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    hold();

    const observer = new ResizeObserver(hold);
    observer.observe(document.body);
    const inputs = ["wheel", "touchstart", "keydown"];
    const release = () => {
      observer.disconnect();
      clearTimeout(timer);
      inputs.forEach((type) => window.removeEventListener(type, release));
    };
    const timer = setTimeout(release, SETTLE_MS);
    inputs.forEach((type) => window.addEventListener(type, release, { passive: true }));

    return release;
  }, []);
}
