import { useCallback, useEffect, useState } from "react";

const NO_PHOTOS = [];

/**
 * Photo links live in public/photos.json, keyed by Strava activity id. The
 * file is fetched once `needed` is true. Returns a lookup from run to its
 * photo addresses, oldest first, or to null while they are still on the way.
 */
export function usePhotos(needed) {
  const [photos, setPhotos] = useState(null);

  useEffect(() => {
    if (!needed) return undefined;
    let alive = true;
    fetch(`${import.meta.env.BASE_URL}photos.json`)
      .then((response) => response.json())
      .then((data) => alive && setPhotos(data))
      .catch(() => alive && setPhotos({}));
    return () => {
      alive = false;
    };
  }, [needed]);

  return useCallback(
    (run) => (photos ? (photos[run.stravaId]?.items ?? NO_PHOTOS) : null),
    [photos]
  );
}
