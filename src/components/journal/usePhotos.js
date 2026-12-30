import { useCallback, useEffect, useState } from "react";

const NO_PHOTOS = [];

/**
 * Photo links live in public/photos.json, keyed by Strava activity id.
 * Returns a lookup from run to its photo addresses, oldest first; until the
 * file arrives every run has none.
 */
export function usePhotos() {
  const [photos, setPhotos] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch(`${import.meta.env.BASE_URL}photos.json`)
      .then((response) => response.json())
      .then((data) => alive && setPhotos(data))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return useCallback((run) => photos?.[run.stravaId]?.items ?? NO_PHOTOS, [photos]);
}
