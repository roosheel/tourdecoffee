import { useMemo, useState } from "react";
import SectionHeader from "./ui/SectionHeader";
import SearchField from "./ui/SearchField";
import SegmentedControl from "./ui/SegmentedControl";
import Pagination from "./ui/Pagination";
import CupRating from "./ui/CupRating";
import { cx } from "../lib/cx";
import { shopName } from "../lib/runs";
import { runs } from "../data";
import { shops as allShops } from "../shops";
import "./CoffeeLog.css";

const PAGE_SIZES = [10, 20, 30].map((size) => ({ key: size, label: String(size) }));

// Sorting by rating is offered once any stop has a rating.
const hasRatings = runs.some((shop) => shop.rating > 0);

const SORTS = [
  { key: "recent", label: "Recent" },
  { key: "name", label: "Name" },
  { key: "distance", label: "Distance" },
  ...(hasRatings ? [{ key: "rating", label: "Rating" }] : []),
];

// "recent" is the order the data arrives in, so it needs no comparator.
const COMPARATORS = {
  name: (a, b) => shopName(a.name).localeCompare(shopName(b.name)),
  distance: (a, b) => b.distance - a.distance,
  rating: (a, b) => b.rating - a.rating,
};

const hasReviews = runs.some((shop) => shop.note);

const shortDate = (date) => date.replace(/, \d{4}$/, "");

function matches(shop, query) {
  return shop.name.toLowerCase().includes(query) || Boolean(shop.hood?.toLowerCase().includes(query));
}

function LogEntry({ shop, expanded, onToggle }) {
  const summary = (
    <>
      <span className="log-entry__name">{shopName(shop.name)}</span>
      {shop.hood && <span className="log-entry__hood">{shop.hood}</span>}
      <CupRating value={shop.rating} />
      <span className="log-entry__distance">{shop.distance} mi</span>
      <span className="log-entry__date">{shortDate(shop.date)}</span>
    </>
  );

  // Only entries with a review open.
  if (!shop.note) {
    return (
      <li className="log-entry">
        <div className="log-entry__summary">{summary}</div>
      </li>
    );
  }

  return (
    <li className={cx("log-entry", expanded && "log-entry--expanded")}>
      <button
        type="button"
        className="log-entry__summary log-entry__summary--toggle"
        aria-expanded={expanded}
        onClick={onToggle}
      >
        {summary}
      </button>
      <div className="log-entry__review" inert={!expanded}>
        <blockquote>&ldquo;{shop.note}&rdquo;</blockquote>
      </div>
    </li>
  );
}

export default function CoffeeLog() {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0].key);
  const [page, setPage] = useState(0);
  const [expandedKey, setExpandedKey] = useState(null);

  const shops = useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = q ? runs.filter((shop) => matches(shop, q)) : [...runs];
    const compare = COMPARATORS[sortBy];
    return compare ? found.sort(compare) : found;
  }, [query, sortBy]);

  const totalPages = Math.ceil(shops.length / pageSize);
  const first = page * pageSize;
  const visible = shops.slice(first, first + pageSize);

  // Any change to what is listed returns to the first page with all rows closed.
  const resetAnd = (update) => (value) => {
    update(value);
    setPage(0);
    setExpandedKey(null);
  };

  const goToPage = (next) => {
    setPage(next);
    setExpandedKey(null);
  };

  return (
    <section id="log" className="section coffee-log">
      <div className="container">
        <SectionHeader title="Coffee log">
          {runs.length} stops at {allShops.length} shops.
          {hasReviews && " Select a shop with a review to read it."}
        </SectionHeader>

        <SearchField
          label="Search shops"
          placeholder="Search shops by name or neighborhood"
          value={query}
          onChange={resetAnd(setQuery)}
        />

        <div className="coffee-log__toolbar">
          <p className="coffee-log__count" aria-live="polite">
            {shops.length === 0
              ? "No shops"
              : `${first + 1} to ${Math.min(first + pageSize, shops.length)} of ${shops.length}`}
          </p>
          <SegmentedControl
            legend="Sort"
            options={SORTS}
            value={sortBy}
            onChange={resetAnd(setSortBy)}
          />
          <SegmentedControl
            legend="Per page"
            options={PAGE_SIZES}
            value={pageSize}
            onChange={resetAnd(setPageSize)}
          />
        </div>

        {shops.length === 0 ? (
          <p className="empty">No shops match &ldquo;{query}&rdquo;. Try a shorter search.</p>
        ) : (
          <ul className="coffee-log__entries">
            {visible.map((shop) => {
              const key = shop.id;
              return (
                <LogEntry
                  key={key}
                  shop={shop}
                  expanded={expandedKey === key}
                  onToggle={() => setExpandedKey(expandedKey === key ? null : key)}
                />
              );
            })}
          </ul>
        )}

        <Pagination
          label="Coffee log pages"
          page={page}
          totalPages={totalPages}
          onChange={goToPage}
        />
      </div>
    </section>
  );
}
