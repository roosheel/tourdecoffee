import { useEffect, useRef, useState } from "react";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import SegmentedControl from "../ui/SegmentedControl";
import { shopIcon, startIcon } from "./mapIcons";
import { TILES } from "./tiles";
import { MEETING_POINT } from "../../content/site";

const ROUTE_MODES = [
  { key: "all", label: "All" },
  { key: "active", label: "This run" },
  { key: "hidden", label: "None" },
];

// Routes carry class names only; Journal.css gives them color and weight.
// Leaflet reads className once, when the line is created, so it is passed
// as a prop and never through pathOptions.
const DASHES = "8 6";
const DRAW_FRAMES = 90;
const FRAME_MS = 16;
// Space kept clear around the selected route, in pixels.
const FIT_MARGIN = 40;

/** The selected route. When `isAnimating` it draws itself point by point. */
function ActiveRoute({ route, isAnimating, onDrawn }) {
  const [drawn, setDrawn] = useState(route.length);

  useEffect(() => {
    if (!isAnimating) {
      setDrawn(route.length);
      return undefined;
    }

    setDrawn(0);
    const step = Math.max(1, Math.floor(route.length / DRAW_FRAMES));
    let points = 0;
    const timer = setInterval(() => {
      points = Math.min(route.length, points + step);
      setDrawn(points);
      if (points === route.length) {
        clearInterval(timer);
        onDrawn();
      }
    }, FRAME_MS);

    return () => clearInterval(timer);
    // onDrawn is a fresh function each render; restarting on it would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, isAnimating]);

  if (drawn < 2) return null;

  return (
    <Polyline
      className="route route--active"
      positions={route.slice(0, drawn)}
      pathOptions={{ dashArray: isAnimating ? undefined : DASHES }}
    />
  );
}

/**
 * Keeps the whole selected route in the middle of the map, in the part the
 * run card does not cover. The map also changes size with the column beside
 * it, so the route is fitted again then, unless the visitor has moved the map.
 */
function FitRoute({ route, cardRef }) {
  const map = useMap();

  useEffect(() => {
    if (route.length < 2) return undefined;
    const container = map.getContainer();
    let moved = false;

    const fit = (animate) => {
      map.invalidateSize({ animate: false, pan: false });
      const top = container.getBoundingClientRect().top;
      const covered = Math.max(0, cardRef.current.getBoundingClientRect().bottom - top);
      map.fitBounds(L.latLngBounds(route), {
        paddingTopLeft: [FIT_MARGIN, covered + FIT_MARGIN],
        paddingBottomRight: [FIT_MARGIN, FIT_MARGIN],
        maxZoom: 15,
        animate,
        duration: 0.5,
      });
    };
    fit(true);

    const { clientWidth, clientHeight } = container;
    let size = `${clientWidth}x${clientHeight}`;
    const observer = new ResizeObserver(() => {
      const next = `${container.clientWidth}x${container.clientHeight}`;
      if (next === size) return;
      size = next;
      if (moved) map.invalidateSize({ animate: false });
      else fit(false);
    });
    observer.observe(container);

    const onMove = () => (moved = true);
    map.on("dragstart", onMove);
    const inputs = ["wheel", "dblclick", "keydown"];
    inputs.forEach((type) => container.addEventListener(type, onMove, { passive: true }));

    return () => {
      observer.disconnect();
      map.off("dragstart", onMove);
      inputs.forEach((type) => container.removeEventListener(type, onMove));
    };
  }, [route, map, cardRef]);

  return null;
}

export default function RunMap({ run, runs, shops, routeOf, onSelectShop }) {
  const [routeMode, setRouteMode] = useState("all");
  const [isAnimating, setIsAnimating] = useState(false);
  const cardRef = useRef(null);
  const route = routeOf(run);

  // A replay belongs to one run; picking another run cancels it.
  useEffect(() => setIsAnimating(false), [run]);

  return (
    <div className="run-map">
      <div ref={cardRef} className="run-map__overlay">
        <p className="run-map__title">
          Run #{run.id}
          <span className="run-map__date">{run.date}</span>
        </p>
        <div className="run-map__controls">
          <SegmentedControl
            legend="Routes"
            options={ROUTE_MODES}
            value={routeMode}
            onChange={setRouteMode}
          />
          <button
            type="button"
            className="run-map__replay label"
            onClick={() => setIsAnimating(true)}
            disabled={isAnimating || routeMode === "hidden"}
          >
            {isAnimating ? "Drawing" : "Replay"}
          </button>
        </div>
      </div>

      <MapContainer
        className="run-map__canvas"
        center={MEETING_POINT}
        zoom={13}
        zoomControl={false}
      >
        <TileLayer url={TILES.url} attribution={TILES.attribution} className={TILES.className} />
        <FitRoute route={route} cardRef={cardRef} />

        {routeMode === "all" &&
          runs
            .filter((other) => other !== run)
            .map((other) => (
              <Polyline key={other.id} className="route route--past" positions={routeOf(other)} />
            ))}

        {routeMode !== "hidden" && (
          <ActiveRoute
            key={run.id}
            route={route}
            isAnimating={isAnimating}
            onDrawn={() => setIsAnimating(false)}
          />
        )}

        {shops.map((shop) => (
          <Marker
            key={shop.runs[0].id}
            position={shop.coords}
            icon={shopIcon(shop.runs.includes(run))}
            eventHandlers={{ click: () => onSelectShop(shop) }}
          >
            <Tooltip direction="top" offset={[0, -12]} opacity={1}>
              {shop.runs.map((visit) => `#${visit.id}`).join(", ")}
            </Tooltip>
          </Marker>
        ))}
        <Marker position={MEETING_POINT} icon={startIcon} interactive={false} />
      </MapContainer>
    </div>
  );
}
