import { useSlideshow } from "../hooks/useSlideshow";
import { cx } from "../lib/cx";
import { CREW_PHOTOS } from "../content/site";
import "./CrewPhotos.css";

/**
 * The crew photos, filling whatever frame they are put in.
 * Crossfades when there are several.
 */
export default function CrewPhotos() {
  const [current, setCurrent] = useSlideshow(CREW_PHOTOS.length);

  return (
    <div className="crew-photos">
      {CREW_PHOTOS.map((photo, i) => (
        <img
          key={photo.src}
          className={cx("crew-photos__photo", i === current && "crew-photos__photo--current")}
          src={photo.src}
          alt={photo.alt}
          aria-hidden={i !== current}
          style={{ objectPosition: photo.position }}
          // The first photo is the first thing on the page; the rest can wait.
          loading={i === 0 ? "eager" : "lazy"}
          fetchPriority={i === 0 ? "high" : "auto"}
          decoding="async"
        />
      ))}

      {CREW_PHOTOS.length > 1 && (
        <div className="crew-photos__indicators" role="group" aria-label="Choose photo">
          {CREW_PHOTOS.map((photo, i) => (
            <button
              key={photo.src}
              type="button"
              className="crew-photos__indicator"
              aria-label={`Photo ${i + 1} of ${CREW_PHOTOS.length}`}
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
