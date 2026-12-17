import { useSlideshow } from "../hooks/useSlideshow";
import { cx } from "../lib/cx";
import { CREW_PHOTOS } from "../content/site";
import "./PhotoBand.css";

/** The crew, directly under the hero. Crossfades when there are several photos. */
export default function PhotoBand() {
  const [current, setCurrent] = useSlideshow(CREW_PHOTOS.length);

  return (
    <div className="photo-band container">
      <div className="photo-band__frame">
        {CREW_PHOTOS.map((photo, i) => (
          <img
            key={photo.src}
            className={cx("photo-band__photo", i === current && "photo-band__photo--current")}
            src={photo.src}
            alt={photo.alt}
            aria-hidden={i !== current}
            style={{ objectPosition: photo.position }}
            loading="lazy"
          />
        ))}

        {CREW_PHOTOS.length > 1 && (
          <div className="photo-band__indicators" role="group" aria-label="Choose photo">
            {CREW_PHOTOS.map((photo, i) => (
              <button
                key={photo.src}
                type="button"
                className="photo-band__indicator"
                aria-label={`Photo ${i + 1} of ${CREW_PHOTOS.length}`}
                aria-pressed={i === current}
                onClick={() => setCurrent(i)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
