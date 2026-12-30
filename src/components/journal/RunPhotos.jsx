import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { shopName } from "../../lib/runs";
import { thumbnail } from "../../lib/photos";

/** The photos taken on a run: a scrolling strip, each opening full size. */
export default function RunPhotos({ run, photos }) {
  const [openIndex, setOpenIndex] = useState(null);
  const [broken, setBroken] = useState([]);
  const dialogRef = useRef(null);
  const isOpen = openIndex !== null;

  useEffect(() => {
    if (isOpen) dialogRef.current?.showModal();
  }, [isOpen]);

  // A photo deleted on Strava stops loading, so it is dropped from the strip.
  const shown = photos.filter((url) => !broken.includes(url));
  if (shown.length === 0) return null;

  const describe = (index) =>
    `Photo ${index + 1} of ${shown.length} from run #${run.id}, ${shopName(run.name)}`;

  const step = (by) =>
    setOpenIndex((index) => Math.min(shown.length - 1, Math.max(0, index + by)));

  const onKeyDown = (event) => {
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  };

  return (
    <div className="run-photos">
      <p className="label label--muted">Photos from this run</p>
      <ul className="run-photos__strip">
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
