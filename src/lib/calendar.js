// Month grids and day keys for the schedule calendar. A day is a plain
// { year, month, day } in the club's time zone (month is 1 to 12), never
// a Date in the visitor's zone: someone abroad still sees New York's days.

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const pad = (n) => String(n).padStart(2, "0");

/** Sortable key for a day: "2026-07-12". */
export const dayKey = ({ year, month, day }) => `${year}-${pad(month)}-${pad(day)}`;

/** "July 2026" */
export const monthTitle = ({ year, month }) => `${MONTH_NAMES[month - 1]} ${year}`;

/** Today in `timeZone`. */
export function todayIn(timeZone, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const read = (type) => Number(parts.find((part) => part.type === type).value);
  return { year: read("year"), month: read("month"), day: read("day") };
}

/** The month `by` months after (or before, when negative) the given one. */
export function shiftMonth({ year, month }, by) {
  const index = year * 12 + (month - 1) + by;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

/** Negative, zero or positive as month `a` is before, the same as or after `b`. */
export const compareMonths = (a, b) => a.year * 12 + a.month - (b.year * 12 + b.month);

/**
 * The weeks of a month, Sunday first. Each week has seven entries: a day
 * number, or null for a cell that belongs to the month before or after.
 */
export function monthWeeks({ year, month }) {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

const SHORT_MONTHS = MONTH_NAMES.map((name) => name.slice(0, 3));

/** A run's date as written in the data ("Jul 12, 2026"), as a day; or null. */
export function parseRunDate(text) {
  const match = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(text);
  const month = match ? SHORT_MONTHS.indexOf(match[1]) + 1 : 0;
  return month ? { year: Number(match[3]), month, day: Number(match[2]) } : null;
}

/** Runs grouped by the day they happened: Map of day key to run list. */
export function runsByDay(runs) {
  const days = new Map();
  for (const run of runs) {
    const day = parseRunDate(run.date);
    if (!day) continue;
    const key = dayKey(day);
    days.set(key, [...(days.get(key) ?? []), run]);
  }
  return days;
}

/** The runs logged in one month, oldest first: [{ day, run }]. */
export function runsInMonth(days, { year, month }) {
  const found = [];
  for (const day of monthWeeks({ year, month }).flat()) {
    if (day === null) continue;
    for (const run of days.get(dayKey({ year, month, day })) ?? []) found.push({ day, run });
  }
  return found;
}
