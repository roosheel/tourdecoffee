// Reads the weekly schedule in content/club.js: the next fixed run, the
// slot for a weekday, and the pattern in words.

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0];

const isFixed = (slot) => !slot.occasional;

/** Weekday index and minutes past midnight for `date`, as seen in `timeZone`. */
function clockIn(timeZone, date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type) => parts.find((part) => part.type === type).value;
  return {
    weekday: WEEKDAYS.indexOf(read("weekday")),
    minutes: Number(read("hour")) * 60 + Number(read("minute")),
  };
}

/**
 * The next slot with a fixed weekday that has not started yet.
 * Returns { slot, daysAway } where daysAway is 0 for today, or null when
 * the schedule has no fixed slots.
 */
export function nextUsualRun(schedule, timeZone, now = new Date()) {
  const fixed = schedule.filter(isFixed);
  const clock = clockIn(timeZone, now);

  for (let daysAway = 0; daysAway <= 7; daysAway++) {
    const weekday = (clock.weekday + daysAway) % 7;
    const slot = fixed
      .filter((candidate) => candidate.weekday === weekday)
      .sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute))
      .find((candidate) => daysAway > 0 || candidate.hour * 60 + candidate.minute > clock.minutes);
    if (slot) return { slot, daysAway };
  }
  return null;
}

/** "today at 6:30am", "tomorrow at 7:30am" or "Friday at 7:30am". */
export function describeNextRun({ slot, daysAway }) {
  const when = daysAway === 0 ? "today" : daysAway === 1 ? "tomorrow" : slot.day;
  return `${when} at ${slot.time}`;
}

/** The fixed slot on a weekday (0 is Sunday), or undefined. */
export function slotOn(schedule, weekday) {
  return schedule.find((slot) => isFixed(slot) && slot.weekday === weekday);
}

/** Monday to Sunday: [{ name: "Mon", slot }], with no slot on a rest day. */
export function weekStrip(schedule) {
  return MONDAY_FIRST.map((weekday) => ({
    name: WEEKDAYS[weekday],
    slot: schedule.find((slot) => slot.weekday === weekday),
  }));
}

/** Fixed slots grouped by start time: [{ time, days: ["Mon", "Wed"] }]. */
export function weeklyPattern(schedule) {
  const groups = new Map();
  for (const slot of schedule.filter(isFixed)) {
    groups.set(slot.time, [...(groups.get(slot.time) ?? []), slot.day.slice(0, 3)]);
  }
  return [...groups].map(([time, days]) => ({ time, days }));
}

/** "Mon and Wed at 6:30am, Fri at 7:30am" */
export function describeWeek(schedule) {
  return weeklyPattern(schedule)
    .map(({ time, days }) => `${days.join(" and ")} at ${time}`)
    .join(", ");
}
