import { ChevronLeft, ChevronRight } from "lucide-react";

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
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            type="button"
            className="pagination__page"
            aria-current={page === i ? "page" : undefined}
            aria-label={`Page ${i + 1}`}
            onClick={() => onChange(i)}
          >
            {i + 1}
          </button>
        ))}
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
