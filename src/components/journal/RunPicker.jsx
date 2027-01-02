import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

/** Previous and next buttons around a scrolling strip of run numbers. */
export default function RunPicker({ runs, current, onSelect }) {
  const stripRef = useRef(null);
  const centeredRef = useRef(false);
  const reducedMotion = usePrefersReducedMotion();

  // Center the selected number in the strip. The strip is scrolled directly:
  // element.scrollIntoView() would also scroll the page down to the journal.
  useEffect(() => {
    const strip = stripRef.current;
    const selected = strip?.querySelector('[aria-pressed="true"]');
    if (!selected) return;

    const left = selected.offsetLeft - (strip.clientWidth - selected.clientWidth) / 2;
    // The first time, start there. After that, glide from run to run.
    const behavior = centeredRef.current && !reducedMotion ? "smooth" : "instant";
    centeredRef.current = true;
    strip.scrollTo({ left: Math.max(0, left), behavior });
  }, [current, runs, reducedMotion]);

  return (
    <div className="run-picker">
      <button
        type="button"
        className="run-picker__step"
        aria-label="Previous run"
        onClick={() => onSelect(current - 1)}
        disabled={current === 0}
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </button>
      <div className="run-picker__strip" ref={stripRef} role="group" aria-label="Choose a run">
        {runs.map((run, i) => (
          <button
            key={run.id}
            type="button"
            className="run-picker__run"
            aria-pressed={i === current}
            aria-label={`Run ${run.id}, ${run.date}`}
            onClick={() => onSelect(i)}
          >
            #{run.id}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="run-picker__step"
        aria-label="Next run"
        onClick={() => onSelect(current + 1)}
        disabled={current >= runs.length - 1}
      >
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
