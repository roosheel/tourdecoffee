import { useCallback, useEffect, useState } from "react";
import { decodePolyline } from "../../lib/polyline";

const NO_ROUTE = [];

/**
 * Route geometry for the map, made at build time from public/routes.json and
 * served in its own chunk. It is fetched once `needed` is true. Returns a
 * lookup from run to its list of [lat, lng] points; until the file arrives
 * every route is empty.
 */
export function useRoutes(needed) {
  const [routes, setRoutes] = useState(null);

  useEffect(() => {
    if (!needed) return undefined;
    let alive = true;
    import("../../generated/routes.json")
      .then(({ default: encoded }) => alive && setRoutes({ encoded, decoded: new Map() }))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [needed]);

  // A route is decoded the first time it is asked for, then kept.
  return useCallback(
    ({ id }) => {
      if (!routes?.encoded[id]) return NO_ROUTE;
      if (!routes.decoded.has(id)) routes.decoded.set(id, decodePolyline(routes.encoded[id]));
      return routes.decoded.get(id);
    },
    [routes]
  );
}
