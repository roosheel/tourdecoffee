import { useState } from "react";
import { describeNextRun, describeWeek, nextUsualRun } from "../lib/schedule";
import { CALENDAR_PATH } from "../lib/routes";
import { LINKS, MEETING_PLACE, SCHEDULE, TIME_ZONE } from "../content/site";
import "./Footer.css";

/** The page signs off with the next run, which is the reason to have read it. */
export default function Footer() {
  const [next] = useState(() => nextUsualRun(SCHEDULE, TIME_ZONE));

  return (
    <footer className="site-footer">
      <div className="container">
        {next && <p className="site-footer__next">See you {describeNextRun(next)}.</p>}
        <a className="btn btn--solid" href={LINKS.strava} target="_blank" rel="noopener noreferrer">
          Join on Strava
        </a>
        <p className="site-footer__where">
          {MEETING_PLACE}, New York City. {describeWeek(SCHEDULE)}.
        </p>
        <ul className="site-footer__links">
          <li>
            <a className="label" href={`${import.meta.env.BASE_URL}${CALENDAR_PATH}`}>
              Calendar
            </a>
          </li>
          <li>
            <a className="label" href={LINKS.instagram} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
          </li>
        </ul>
        <p className="site-footer__legal">
          &copy; {new Date().getFullYear()} Tour de Coffee Run Club
        </p>
      </div>
    </footer>
  );
}
