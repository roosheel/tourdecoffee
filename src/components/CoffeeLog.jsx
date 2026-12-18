import { useMemo, useState } from "react";
import SectionHeader from "./ui/SectionHeader";
import SearchField from "./ui/SearchField";
import SegmentedControl from "./ui/SegmentedControl";
import Pagination from "./ui/Pagination";
import Stars from "./ui/Stars";
import { cx } from "../lib/cx";
import { shopName } from "../lib/runs";
import { coffeeLog } from "../data";
import { shops as allShops } from "../shops";
import "./CoffeeLog.css";

const PAGE_SIZES = [10, 20, 30].map((size) => ({ key: size, label: String(size) }));

// Sorting by rating is offered once any stop has a rating.
const hasRatings = coffeeLog.some((shop) => shop.s > 0);

const SORTS = [
  { key: "recent", label: "Recent" },
  { key: "name", label: "Name" },
  { key: "distance", label: "Distance" },
  ...(hasRatings ? [{ key: "rating", label: "Rating" }] : []),
];

// "recent" is the order the data arrives in, so it needs no comparator.
const COMPARATORS = {
  name: (a, b) => shopName(a.n).localeCompare(shopName(b.n)),
  distance: (a, b) => b.d - a.d,
  rating: (a, b) => b.s - a.s,
};

const hasReviews = coffeeLog.some((shop) => shop.t);

const entryKey = (shop) => `${shop.n}|${shop.dt}`;

function matches(shop, query) {
  return shop.n.toLowerCase().includes(query) || Boolean(shop.h?.toLowerCase().includes(query));
}

function LogEntry({ shop, expanded, onToggle }) {
  const summary = (
    <>
      <span className="log-entry__name">{shopName(shop.n)}</span>
      {shop.h && <span className="log-entry__hood">{shop.h}</span>}
      <Stars value={shop.s} />
      <span className="log-entry__distance">{shop.d} mi</span>
      <span className="log-entry__date">{shop.dt}</span>
    </>
  );

  // Only entries with a review open.
  if (!shop.t) {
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
        <blockquote>&ldquo;{shop.t}&rdquo;</blockquote>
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
    const found = q ? coffeeLog.filter((shop) => matches(shop, q)) : [...coffeeLog];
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
          {coffeeLog.length} stops at {allShops.length} shops.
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
              const key = entryKey(shop);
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
