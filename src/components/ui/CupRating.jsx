import { cupLevels, formatRating } from "../../lib/rating";

// The club's cup, drawn simply enough to read at text size. It tapers from
// 14 units wide at the rim (y 5) to 10.4 at the base (y 22).
const TOP = 5;
const BASE = 22;

/** The coffee-blue part of the cup, filled from the base up to `level` (0 to 1). */
function fillPath(level) {
  const y = BASE - (BASE - TOP) * level;
  const inset = 1.8 * (1 - level);
  return `M${3 + inset} ${y}H${17 - inset}L15.2 ${BASE}H4.8Z`;
}

function Cup({ level, size }) {
  return (
    <svg
      className={level > 0 ? "cup" : "cup cup--empty"}
      viewBox="0 0 20 24"
      width={(size * 20) / 24}
      height={size}
      aria-hidden="true"
    >
      {level > 0 && <path className="cup__fill" d={fillPath(level)} />}
      {level === 1 && <path className="cup__label" d="M6.6 9.5h6.8v6.2L10 18l-3.4-2.3z" />}
      <path className="cup__outline" d="M3 5 4.8 22h10.4L17 5" />
      <rect className="cup__rim" x="1.5" y="2" width="17" height="3.4" rx="1.7" />
    </svg>
  );
}

/**
 * The crew's rating out of ten, as five cups and the number. `scale` adds
 * "/10" after it. Renders nothing when unrated.
 */
export default function CupRating({ value, size = 16, scale = false }) {
  if (!value) return null;
  const shown = formatRating(value);

  return (
    <span className="cup-rating" role="img" aria-label={`Rated ${shown} out of 10`}>
      {cupLevels(value).map((level, i) => (
        <Cup key={i} level={level} size={size} />
      ))}
      <span className="cup-rating__number">
        {shown}
        {scale && "/10"}
      </span>
    </span>
  );
}
