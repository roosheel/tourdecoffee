import { usualDistance } from "../lib/shopIndex";
import { CALENDAR_FILE, CALENDAR_PATH } from "../lib/routes";
import { DIRECTIONS_URL, MEETING_PLACE, SCHEDULE, USUAL_PACE } from "../content/site";
import { runs } from "../data";
import "./About.css";

const BASE = import.meta.env.BASE_URL;
const [short, long] = usualDistance(runs);
const weekly = SCHEDULE.filter((slot) => Number.isInteger(slot.weekday));

/** What the club is, and everything a first-timer needs in order to turn up. */
export default function About() {
  return (
    <section id="about" className="section about">
      <div className="container about__grid">
        <div className="about__story">
          <h2 className="about__title">What&rsquo;s the deal?</h2>
          <p>
            Tour de Coffee started because we got tired of running in circles. So we started
            running to coffee shops instead.
          </p>
          <p>
            Nobody checks splits. It&rsquo;s 5 to 20 people who like starting the day moving and
            ending it caffeinated. If that&rsquo;s you, just show up. Seriously. We&rsquo;re nice.
          </p>
        </div>

        <div className="about__when">
          <ul className="about__week">
            {weekly.map((slot) => (
              <li key={slot.day}>
                <span>{slot.day}</span>
                <span>{slot.time}</span>
              </li>
            ))}
          </ul>
          <dl className="about__facts">
            <div>
              <dt>Where</dt>
              <dd>
                <a className="link" href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">
                  {MEETING_PLACE}
                </a>
              </dd>
            </div>
            <div>
              <dt>How far</dt>
              <dd>
                Usually {short} to {long} miles, ending at the coffee
              </dd>
            </div>
            <div>
              <dt>How fast</dt>
              <dd>About {USUAL_PACE}. All paces welcome</dd>
            </div>
          </dl>
          <p className="about__links">
            <a className="btn" href={`${BASE}${CALENDAR_FILE}`}>
              Add to my calendar
            </a>
            <a className="link" href={`${BASE}${CALENDAR_PATH}`}>
              See every past run
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
