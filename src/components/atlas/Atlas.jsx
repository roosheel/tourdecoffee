import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SearchField from "../ui/SearchField";
import ShopCaption from "./ShopCaption";
import { useAtlas } from "../../hooks/useAtlas";
import { useReadingLine } from "../../hooks/useReadingLine";
import { cx } from "../../lib/cx";
import { runIdFromPath, runPath } from "../../lib/runs";
import { countNeighborhoods, matchesSearch, recordsOf } from "../../lib/shopIndex";
import { MEETING_SPOT } from "../../content/site";
import { runs } from "../../data";
import { shops } from "../../shops";
import "./Atlas.css";

const BASE = import.meta.env.BASE_URL;
const NEIGHBORHOODS = countNeighborhoods(shops);
const RECORDS = recordsOf(runs, shops);
const shopOfRun = (runId) => shops.find((shop) => shop.runs.some((run) => run.id === runId));

/** Every run has its own address (run/156/). Opening one starts the atlas on it. */
const runFromAddress = () => {
  const id = runIdFromPath(window.location.pathname);
  return shopOfRun(id) ? id : null;
};

/**
 * Every shop the club has run to, as one long paragraph of names beside a
 * pinned map. Scrolling through the names, pointing at one or tapping one
 * draws the run that went there.
 */
export default function Atlas() {
  const [runId, setRunId] = useState(() => runFromAddress() ?? shops[0].runs[0].id);
  const [filter, setFilter] = useState({ query: "", neighborhood: "" });
  const sectionRef = useRef(null);
  const mapRef = useRef(null);
  const listRef = useRef(null);

  const listed = useMemo(() => shops.filter((shop) => matchesSearch(shop, filter)), [filter]);
  const shop = shopOfRun(runId);
  const run = shop.runs.find((visit) => visit.id === runId);
  const canvasRef = useAtlas({ runIds: [runId], label: shop.name, meetingSpot: MEETING_SPOT });

  const hold = useReadingLine({
    listRef,
    coverRef: mapRef,
    dependency: listed,
    onReach: (index) => listed[index] && setRunId(listed[index].runs[0].id),
  });

  // A choice made by hand goes in the address bar, so it can be shared or reloaded.
  const choose = useCallback(
    (id) => {
      hold();
      setRunId(id);
      window.history.replaceState(null, "", `${BASE}${runPath(id)}`);
    },
    [hold]
  );

  // A visitor who followed a link to one run lands on the map, not at the top of the page.
  useEffect(() => {
    if (runFromAddress() === null) return;
    hold();
    sectionRef.current?.scrollIntoView({ behavior: "instant" });
    hold();
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A new search shows its first shop.
  const search = (next) => {
    setFilter(next);
    const first = shops.find((candidate) => matchesSearch(candidate, next));
    hold();
    if (first) setRunId(first.runs[0].id);
  };

  const pick = (event, candidate) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return; // a new tab
    event.preventDefault();
    choose(candidate.runs[0].id);
  };

  // Only a hand moving the mouse counts. Names also pass under a still
  // pointer while the page scrolls, and then the scroll decides.
  const pointAt = (event, candidate) => {
    const isMoving = event.movementX !== 0 || event.movementY !== 0;
    if (event.pointerType !== "mouse" || !isMoving || candidate === shop) return;
    hold();
    setRunId(candidate.runs[0].id);
  };

  return (
    <section id="runs" className="atlas" ref={sectionRef}>
      <div className="atlas__map" ref={mapRef}>
        <canvas
          ref={canvasRef}
          className="atlas__canvas"
          role="img"
          aria-label={`Map of New York with the route of run ${run.id} to ${shop.name}, ${run.distance.toFixed(1)} miles`}
        />
        <ShopCaption shop={shop} run={run} onSelectRun={choose} />
      </div>

      <div className="atlas__index">
        <header className="atlas__header">
          <h2 className="atlas__title">{shops.length} coffee shops, on&nbsp;foot</h2>
          <p>Scroll the names, or pick one. The map draws how we got there.</p>
        </header>

        <div className="atlas__tools">
          <SearchField
            label="Find a shop"
            placeholder="Is yours here?"
            value={filter.query}
            onChange={(query) => search({ ...filter, query })}
          />
          <select
            className="picker"
            aria-label="Neighborhood"
            value={filter.neighborhood}
            onChange={(event) => search({ ...filter, neighborhood: event.target.value })}
          >
            <option value="">All {NEIGHBORHOODS.length} neighborhoods</option>
            {NEIGHBORHOODS.map(({ name, count }) => (
              <option key={name} value={name}>
                {name} ({count})
              </option>
            ))}
          </select>
        </div>

        <ul className="atlas__records">
          {RECORDS.map(({ name, value, runId: recordId }) => (
            <li key={name}>
              <button type="button" onClick={() => choose(recordId)} aria-pressed={runId === recordId}>
                <span>{name}</span> <strong>{value}</strong>
              </button>
            </li>
          ))}
        </ul>

        {listed.length > 0 ? (
          <ul className="atlas__names" ref={listRef}>
            {listed.map((candidate) => (
              <li key={candidate.runs[0].id}>
                {/* A link, so a long name can wrap and a run can open in a new tab. */}
                <a
                  className={cx("atlas__name", candidate === shop && "atlas__name--current")}
                  href={`${BASE}${runPath(candidate.runs[0].id)}`}
                  aria-current={candidate === shop ? "true" : undefined}
                  onClick={(event) => pick(event, candidate)}
                  onPointerMove={(event) => pointAt(event, candidate)}
                >
                  {candidate.name}
                  {candidate.runs.length > 1 && (
                    <sup aria-label={`, ${candidate.runs.length} visits`}>{candidate.runs.length}</sup>
                  )}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="atlas__none">We haven&rsquo;t run there yet. Suggest it on the next one.</p>
        )}
      </div>
    </section>
  );
}
