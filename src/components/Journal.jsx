import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SectionHeader from "./ui/SectionHeader";
import SearchField from "./ui/SearchField";
import SegmentedControl from "./ui/SegmentedControl";
import RunPicker from "./journal/RunPicker";
import RunMap from "./journal/RunMap";
import RunDetail from "./journal/RunDetail";
import RunPhotos from "./journal/RunPhotos";
import { useRoutes } from "./journal/useRoutes";
import { usePhotos } from "./journal/usePhotos";
import { useNear } from "../hooks/useNear";
import { runIdFromPath, runPath } from "../lib/runs";
import { runs } from "../data";
import { shops } from "../shops";
import "./Journal.css";

// Every run has its own address (run/156/). Opening one selects that run.
const runFromAddress = () => {
  const id = runIdFromPath(window.location.pathname);
  return runs.some((run) => run.id === id) ? id : null;
};

// Sorting by rating is offered once any run has a rating.
const hasRatings = runs.some((run) => run.rating > 0);

const SORTS = [
  { key: "recent", label: "Recent" },
  { key: "longest", label: "Longest" },
  { key: "shortest", label: "Shortest" },
  ...(hasRatings ? [{ key: "rating", label: "Top rated" }] : []),
];

// "recent" is the order the data arrives in, so it needs no comparator.
const COMPARATORS = {
  longest: (a, b) => b.distance - a.distance,
  shortest: (a, b) => a.distance - b.distance,
  rating: (a, b) => b.rating - a.rating,
};

function matches(run, query) {
  return (
    run.name.toLowerCase().includes(query) || Boolean(run.hood?.toLowerCase().includes(query))
  );
}

export default function Journal() {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [selectedId, setSelectedId] = useState(runFromAddress);
  const sectionRef = useRef(null);
  // The routes, and with them the map tiles, and the photos are downloaded when
  // the section is near. Building the map itself is slow but needs no download,
  // so that happens with the section, before anyone is scrolling past it.
  const near = useNear(sectionRef);
  const routeOf = useRoutes(near);
  const photosOf = usePhotos(near);

  // A visitor who followed a link to one run lands on the journal, not at the top of the page.
  useEffect(() => {
    if (runFromAddress() !== null) sectionRef.current?.scrollIntoView();
  }, []);

  // Picking a run puts its address in the bar, so the page can be shared
  // or reloaded as it is. With no run picked, the address is the home page.
  const select = (id) => {
    setSelectedId(id);
    const path = id === null ? "" : runPath(id);
    window.history.replaceState(null, "", `${import.meta.env.BASE_URL}${path}`);
  };

  const listed = useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = q ? runs.filter((run) => matches(run, q)) : [...runs];
    const compare = COMPARATORS[sortBy];
    return compare ? found.sort(compare) : found;
  }, [query, sortBy]);

  // The selection is a run id. With no id, or one the filter has removed,
  // the first listed run is shown.
  const selectedIndex = Math.max(0, listed.findIndex((run) => run.id === selectedId));
  const run = listed[selectedIndex];

  const selectIndex = (index) => {
    const next = listed[Math.min(listed.length - 1, Math.max(0, index))];
    if (next) select(next.id);
  };

  // A changed filter or sort starts again from the top of the new list.
  const resetAnd = (update) => (value) => {
    update(value);
    select(null);
  };

  const shop = useMemo(() => {
    if (!run) return null;
    const group = shops.find((candidate) => candidate.runs.includes(run));
    return {
      runs: group.runs,
      // Handles are annotated per run, so fall back to any other visit
      // to the same shop that carries one.
      instagram: run.ig || group.runs.find((visit) => visit.ig)?.ig || "",
      website: run.website || group.runs.find((visit) => visit.website)?.website || "",
    };
  }, [run]);

  const isListed = (candidate) => listed.includes(candidate);

  // Stays the same function from render to render, so the map's markers can
  // skip rendering when only the selected run changes.
  const selectShopRef = useRef(null);
  selectShopRef.current = (picked) => select((picked.runs.find(isListed) ?? listed[0]).id);
  const selectShop = useCallback((picked) => selectShopRef.current(picked), []);

  return (
    <section id="journal" className="section journal" ref={sectionRef}>
      <div className="container">
        <SectionHeader title="Run journal">
          Every run, every route, every coffee shop.
        </SectionHeader>

        <div className="journal__toolbar">
          <SearchField
            label="Filter runs"
            placeholder="Filter by name or neighborhood"
            value={query}
            onChange={resetAnd(setQuery)}
          />
          <SegmentedControl
            legend="Sort"
            options={SORTS}
            value={sortBy}
            onChange={resetAnd(setSortBy)}
          />
          <p className="journal__count" aria-live="polite">
            {listed.length} {listed.length === 1 ? "run" : "runs"} {query.trim() ? "matched" : "logged"}
          </p>
        </div>

        {run ? (
          <>
            <RunPicker runs={listed} current={selectedIndex} onSelect={selectIndex} />
            <div className="journal__grid">
              <RunMap
                run={run}
                runs={runs}
                shops={shops}
                routeOf={routeOf}
                onSelectShop={selectShop}
              />
              <div className="journal__side">
                <RunDetail
                  run={run}
                  totalRuns={runs.length}
                  shop={shop}
                  otherVisits={shop.runs.filter((visit) => visit !== run && isListed(visit))}
                  onSelectRun={(visit) => select(visit.id)}
                />
                <RunPhotos key={run.id} run={run} photos={photosOf(run)} />
              </div>
            </div>
          </>
        ) : (
          <p className="empty">No runs match &ldquo;{query}&rdquo;. Try a shorter search.</p>
        )}
      </div>
    </section>
  );
}
