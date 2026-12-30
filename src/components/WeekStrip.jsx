import { Coffee } from "lucide-react";
import { cx } from "../lib/cx";
import { weekStrip } from "../lib/schedule";
import { SCHEDULE } from "../content/site";
import "./WeekStrip.css";

const describe = (slot) => {
  if (!slot) return "no run";
  return slot.occasional ? `occasional run at ${slot.time}, to be confirmed` : `run at ${slot.time}`;
};

/** The week in seven boxes: a cup on every run day, dashed when the run is occasional. */
export default function WeekStrip() {
  return (
    <div className="week-strip">
      <ol className="week-strip__days" aria-label="Runs in a usual week">
        {weekStrip(SCHEDULE).map(({ name, slot }) => (
          <li
            key={name}
            className={cx(
              "week-strip__day",
              slot && "week-strip__day--run",
              slot?.occasional && "week-strip__day--occasional"
            )}
          >
            <span className="visually-hidden">
              {name}: {describe(slot)}
            </span>
            <span className="week-strip__name" aria-hidden="true">
              {name}
            </span>
            {slot && (
              <>
                <Coffee size={20} strokeWidth={1.75} aria-hidden="true" />
                <span className="week-strip__time" aria-hidden="true">
                  {slot.time}
                </span>
                {slot.occasional && (
                  <span className="week-strip__time" aria-hidden="true">
                    TBD
                  </span>
                )}
              </>
            )}
          </li>
        ))}
      </ol>
      <p className="week-strip__note">TBD days are occasional. Check Strava.</p>
    </div>
  );
}
