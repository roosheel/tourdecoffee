import { ChevronLeft, ChevronRight } from "lucide-react";
import { pageSlots } from "../../lib/pagination";

/** `page` is zero-based. Renders nothing when there is a single page. */
export default function Pagination({ page, totalPages, onChange, label }) {
  if (totalPages < 2) return null;

  return (
    <nav className="pagination" aria-label={label}>
      <button
        type="button"
        className="pagination__step label"
        onClick={() => onChange(page - 1)}
        disabled={page === 0}
      >
        <ChevronLeft size={14} aria-hidden="true" /> Prev
      </button>
      <div className="pagination__pages">
        {pageSlots(page, totalPages).map((slot, i) =>
          slot === null ? (
            <span key={`gap-${i}`} className="pagination__gap" aria-hidden="true">
              &hellip;
            </span>
          ) : (
            <button
              key={slot}
              type="button"
              className="pagination__page"
              aria-current={page === slot ? "page" : undefined}
              aria-label={`Page ${slot + 1}`}
              onClick={() => onChange(slot)}
            >
              {slot + 1}
            </button>
          )
        )}
      </div>
      <button
        type="button"
        className="pagination__step label"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages - 1}
      >
        Next <ChevronRight size={14} aria-hidden="true" />
      </button>
    </nav>
  );
}
