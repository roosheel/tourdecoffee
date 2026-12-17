import { useCallback, useEffect, useState } from "react";

const NO_ROUTE = [];

/**
 * Route geometry lives in public/routes.json so it is served as a static
 * file and stays out of the JS bundle. Returns a lookup from run to its
 * list of [lat, lng] points; until the file arrives every route is empty.
 */
export function useRoutes() {
  const [routes, setRoutes] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch(`${import.meta.env.BASE_URL}routes.json`)
      .then((response) => response.json())
      .then((data) => alive && setRoutes(data))
      .catch(() => alive && setRoutes({}));
    return () => {
      alive = false;
    };
  }, []);

  return useCallback((run) => routes?.[run.id] ?? NO_ROUTE, [routes]);
}
