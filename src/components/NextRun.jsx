import { useState } from "react";
import { describeNextRun, nextUsualRun } from "../lib/schedule";
import { MEETING_SPOT, SCHEDULE, TIME_ZONE } from "../content/site";
import "./NextRun.css";

/**
 * One line that says when the club next meets on its fixed weekly slots.
 * It reads the schedule only. It cannot know about a cancelled run, so
 * it says "usual" and points to Strava for changes.
 */
export default function NextRun() {
  const [next] = useState(() => nextUsualRun(SCHEDULE, TIME_ZONE));
  if (!next) return null;

  return (
    <p className="next-run">
      <span className="label label--accent">Next usual run</span>
      <span>
        {describeNextRun(next)}, at the {MEETING_SPOT}.
      </span>
    </p>
  );
}
