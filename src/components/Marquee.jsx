import { cx } from "../lib/cx";
import "./Marquee.css";

const COPIES_PER_GROUP = 3;

/**
 * A slow one-line ticker. The text is laid out twice so the loop has no
 * seam; the second copy is hidden from screen readers.
 */
export default function Marquee({ text, duration = 45, reverse = false }) {
  const line = text.repeat(COPIES_PER_GROUP);

  return (
    <div
      className={cx("marquee", reverse && "marquee--reverse")}
      style={{ "--marquee-duration": `${duration}s` }}
    >
      <div className="marquee__track label">
        <span>{line}</span>
        <span aria-hidden="true">{line}</span>
      </div>
    </div>
  );
}
