import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SectionHeader from "./ui/SectionHeader";
import { cx } from "../lib/cx";
import {
  compareMonths,
  dayKey,
  monthTitle,
  monthWeeks,
  parseRunDate,
  runsByDay,
  shiftMonth,
  todayIn,
  WEEKDAY_NAMES,
} from "../lib/calendar";
import { describeWeek, slotOn } from "../lib/schedule";
import { runPath, shopName } from "../lib/runs";
import { SCHEDULE, TIME_ZONE } from "../content/site";
import { runs } from "../data";
import "./Schedule.css";

const BASE = import.meta.env.BASE_URL;
const MONTHS_AHEAD = 2;

const logged = runsByDay(runs);
// The calendar goes back as far as the first logged run.
const firstRunMonth = [...logged.keys()].sort().map((key) => parseRunDate(logged.get(key)[0].date))[0];

/**
 * One day. A day with a logged run links to that run's page. A day from
 * today onward that falls on a weekly slot shows the usual start time.
 * A past day with no logged run stays empty: the site does not claim a
 * run that Strava does not have.
 */
function CalendarDay({ day, weekday, view, today }) {
  if (day === null) return <td className="calendar__day calendar__day--blank" />;

  const key = dayKey({ ...view, day });
  const todayKey = dayKey(today);
  const dayRuns = logged.get(key);
  const slot = key >= todayKey ? slotOn(SCHEDULE, weekday) : undefined;

  return (
    <td className={cx("calendar__day", key === todayKey && "calendar__day--today")}>
      <span className="calendar__date">{day}</span>
      {dayRuns?.map((run) => (
        <a
          key={run.id}
          className="calendar__run"
          href={`${BASE}${runPath(run.id)}`}
          aria-label={`Run ${run.id}: ${shopName(run.name)}`}
        >
          <span className="calendar__run-name">{shopName(run.name)}</span>
        </a>
      ))}
      {!dayRuns && slot && <span className="calendar__slot">{slot.time}</span>}
    </td>
  );
}

export default function Schedule() {
  const [today] = useState(() => todayIn(TIME_ZONE));
  const thisMonth = { year: today.year, month: today.month };
  const [view, setView] = useState(thisMonth);

  const first = firstRunMonth ?? thisMonth;
  const last = shiftMonth(thisMonth, MONTHS_AHEAD);
  const title = monthTitle(view);

  return (
    <section id="schedule" className="section schedule">
      <div className="container">
        <SectionHeader title="When to show up">
          {describeWeek(SCHEDULE)}, at the Apple Store cube on 5th Ave. All paces welcome.
        </SectionHeader>

        <div className="calendar">
          <div className="calendar__bar">
            <button
              type="button"
              className="step-btn"
              aria-label="Previous month"
              onClick={() => setView(shiftMonth(view, -1))}
              disabled={compareMonths(view, first) <= 0}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <h3 className="calendar__month" aria-live="polite">
              {title}
            </h3>
            <button
              type="button"
              className="step-btn"
              aria-label="Next month"
              onClick={() => setView(shiftMonth(view, 1))}
              disabled={compareMonths(view, last) >= 0}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>

          <table className="calendar__grid">
            <caption className="visually-hidden">Runs in {title}</caption>
            <thead>
              <tr>
                {WEEKDAY_NAMES.map((name) => (
                  <th key={name} scope="col" className="label">
                    <abbr title={name}>{name.slice(0, 3)}</abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthWeeks(view).map((week, w) => (
                <tr key={w}>
                  {week.map((day, weekday) => (
                    <CalendarDay key={weekday} day={day} weekday={weekday} view={view} today={today} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="calendar__foot">
            <ul className="calendar__legend">
              <li>
                <span className="calendar__key calendar__key--run" aria-hidden="true" /> Logged run.
                Select it to open the run.
              </li>
              <li>
                <span className="calendar__key calendar__key--slot" aria-hidden="true">
                  6:30am
                </span>{" "}
                Usual start. Check Strava for changes.
              </li>
            </ul>
            {compareMonths(view, thisMonth) !== 0 && (
              <button type="button" className="link" onClick={() => setView(thisMonth)}>
                Back to this month
              </button>
            )}
          </div>
          <p className="calendar__note">
            Theme runs happen on select Sundays and the time varies, so they are not on the
            calendar until they are run.
          </p>
        </div>
      </div>
    </section>
  );
}
