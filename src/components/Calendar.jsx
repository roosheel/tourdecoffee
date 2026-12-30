import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cx } from "../lib/cx";
import {
  compareMonths,
  dayKey,
  monthTitle,
  monthWeeks,
  parseRunDate,
  runsByDay,
  runsInMonth,
  shiftMonth,
  todayIn,
  WEEKDAY_NAMES,
} from "../lib/calendar";
import { slotOn } from "../lib/schedule";
import { runPath, shopName } from "../lib/runs";
import { SCHEDULE, TIME_ZONE } from "../content/site";
import { runs } from "../data";
import "./Calendar.css";

const BASE = import.meta.env.BASE_URL;
const MONTHS_AHEAD = 2;
const runHref = (run) => `${BASE}${runPath(run.id)}`;

// Every completed run, placed on the day it was run.
const logged = runsByDay(runs);
const loggedDays = [...logged.keys()].sort();
const monthOf = (key) => {
  const { year, month } = parseRunDate(logged.get(key)[0].date);
  return { year, month };
};
const firstRunMonth = loggedDays.length ? monthOf(loggedDays[0]) : null;
const lastRunMonth = loggedDays.length ? monthOf(loggedDays.at(-1)) : null;
const lastRun = loggedDays.length ? logged.get(loggedDays.at(-1))[0] : null;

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
          href={runHref(run)}
          aria-label={`Run ${run.id}: ${shopName(run.name)}`}
        >
          <span className="calendar__run-name">{shopName(run.name)}</span>
        </a>
      ))}
      {!dayRuns && slot && (
        <span className="calendar__slot">
          {slot.time}
          {slot.occasional && <span className="calendar__tbd"> TBD</span>}
        </span>
      )}
    </td>
  );
}

/** The month's completed runs as a list: on a phone the grid shows only dots. */
function MonthRuns({ view }) {
  const found = runsInMonth(logged, view);
  const title = monthTitle(view);
  const miles = found.reduce((sum, { run }) => sum + run.distance, 0);

  if (found.length === 0) {
    return <p className="month-runs__empty">No runs are logged in {title}.</p>;
  }

  return (
    <div className="month-runs">
      <h2 className="month-runs__title label">
        {found.length} {found.length === 1 ? "run" : "runs"} in {title}, {miles.toFixed(1)} miles
      </h2>
      <ol className="month-runs__list">
        {found.map(({ day, run }) => (
          <li key={run.id}>
            <a className="month-runs__run" href={runHref(run)}>
              <span className="month-runs__day">{day}</span>
              <span className="month-runs__name">{shopName(run.name)}</span>
              <span className="month-runs__miles">{run.distance.toFixed(1)} mi</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * A month calendar that is both schedule and log: completed runs on the
 * days they were run, usual start times on the days to come.
 */
export default function Calendar() {
  const [today] = useState(() => todayIn(TIME_ZONE));
  const thisMonth = { year: today.year, month: today.month };
  const [view, setView] = useState(thisMonth);

  const first = firstRunMonth ?? thisMonth;
  const last = shiftMonth(thisMonth, MONTHS_AHEAD);
  const title = monthTitle(view);
  // A month that has started but is after the last synced run would look
  // empty for no reason, so the calendar says where the log ends.
  const pastTheLog =
    lastRunMonth && compareMonths(view, lastRunMonth) > 0 && compareMonths(view, thisMonth) <= 0;

  return (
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
        <h2 className="calendar__month" aria-live="polite">
          {title}
        </h2>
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

      {pastTheLog && (
        <p className="calendar__status">
          Completed runs are logged up to {lastRun.date}. Newer runs show here after the next
          Strava sync.{" "}
          <button type="button" className="link" onClick={() => setView(lastRunMonth)}>
            Go to {monthTitle(lastRunMonth)}
          </button>
        </p>
      )}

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
            <span className="calendar__key calendar__key--run" aria-hidden="true" /> Completed run.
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

      <MonthRuns view={view} />

      <p className="calendar__note">
        Friday and Sunday runs are occasional. TBD means the run is not confirmed, so check Strava
        first.
      </p>
    </div>
  );
}
