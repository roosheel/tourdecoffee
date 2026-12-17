import { Star } from "lucide-react";
import { cx } from "../../lib/cx";

const MAX = 5;

/** Star rating out of five. Renders nothing for unrated items. */
export default function Stars({ value, size = 12 }) {
  if (!value) return null;

  return (
    <span className="stars" role="img" aria-label={`${value} out of ${MAX} stars`}>
      {Array.from({ length: MAX }, (_, i) => (
        <Star
          key={i}
          size={size}
          aria-hidden="true"
          className={cx("stars__star", i < value && "stars__star--on")}
        />
      ))}
    </span>
  );
}
