import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { shopName } from "../../lib/runs";
import { thumbnail } from "../../lib/photos";

/** The photos taken on a run: a carousel, each photo opening full size. */
export default function RunPhotos({ run, photos }) {
  const [openIndex, setOpenIndex] = useState(null);
  const [broken, setBroken] = useState([]);
  const dialogRef = useRef(null);
  const stripRef = useRef(null);
  const isOpen = openIndex !== null;
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (isOpen) dialogRef.current?.showModal();
  }, [isOpen]);

  // Hold the carousel's place until the links arrive, so nothing below it jumps.
  if (!photos) {
    return (
      <div className="run-photos" aria-hidden="true">
        <div className="run-photos__header" />
        <div className="run-photos__strip">
          <div className="run-photos__thumb run-photos__thumb--waiting" />
        </div>
      </div>
    );
  }

  // A photo deleted on Strava stops loading, so it is dropped from the strip.
  const shown = photos.filter((url) => !broken.includes(url));
  if (shown.length === 0) return null;

  const describe = (index) =>
    `Photo ${index + 1} of ${shown.length} from run #${run.id}, ${shopName(run.name)}`;

  const step = (by) =>
    setOpenIndex((index) => Math.min(shown.length - 1, Math.max(0, index + by)));

  // One press moves the carousel on by a full view; scroll snapping lines it up.
  const slide = (direction) => {
    const strip = stripRef.current;
    strip.scrollBy({ left: direction * strip.clientWidth, behavior: reducedMotion ? "instant" : "smooth" });
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  };

  return (
    <div className="run-photos">
      <div className="run-photos__header">
        <p className="label label--muted">
          {shown.length} {shown.length === 1 ? "photo" : "photos"}
        </p>
        {shown.length > 2 && (
          <div className="run-photos__steps">
            <button
              type="button"
              className="step-btn"
              aria-label="Scroll photos back"
              onClick={() => slide(-1)}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="step-btn"
              aria-label="Scroll photos forward"
              onClick={() => slide(1)}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <ul className="run-photos__strip" ref={stripRef}>
        {shown.map((url, i) => (
          <li key={url}>
            <button type="button" className="run-photos__thumb" onClick={() => setOpenIndex(i)}>
              <img
                src={thumbnail(url)}
                alt={describe(i)}
                loading="lazy"
                onError={() => setBroken((urls) => [...urls, url])}
              />
            </button>
          </li>
        ))}
      </ul>

      {isOpen && (
        <dialog
          ref={dialogRef}
          className="photo-viewer"
          aria-label="Run photos"
          onClose={() => setOpenIndex(null)}
          onKeyDown={onKeyDown}
          onClick={(event) => event.target === event.currentTarget && dialogRef.current.close()}
        >
          <img
            key={shown[openIndex]}
            className="photo-viewer__photo"
            src={shown[openIndex]}
            alt={describe(openIndex)}
          />
          <div className="photo-viewer__bar">
            <button
              type="button"
              className="step-btn"
              aria-label="Previous photo"
              onClick={() => step(-1)}
              disabled={openIndex === 0}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <p aria-live="polite">
              {openIndex + 1} of {shown.length}
            </p>
            <button
              type="button"
              className="step-btn"
              aria-label="Next photo"
              onClick={() => step(1)}
              disabled={openIndex === shown.length - 1}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="step-btn"
              aria-label="Close photos"
              onClick={() => dialogRef.current.close()}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}
