import { describeWeek } from "../lib/schedule";
import { CALENDAR_PATH } from "../lib/routes";
import { LINKS, MEETING_PLACE, SCHEDULE } from "../content/site";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p className="site-footer__name">Tour de Coffee</p>
        <p>New York City</p>
        <p>
          {MEETING_PLACE}. {describeWeek(SCHEDULE)}.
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
          <li>
            <a className="label" href={LINKS.strava} target="_blank" rel="noopener noreferrer">
              Strava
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
