// The weekly runs as an iCalendar file (RFC 5545), one repeating event per
// weekday. Times are New York wall-clock times, so daylight saving is right.

const DAY_CODES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const HOURS_BLOCKED = 1;

const NEW_YORK = [
  "BEGIN:VTIMEZONE",
  "TZID:America/New_York",
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:-0500",
  "TZOFFSETTO:-0400",
  "TZNAME:EDT",
  "DTSTART:20070311T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:-0400",
  "TZOFFSETTO:-0500",
  "TZNAME:EST",
  "DTSTART:20071104T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

const two = (n) => String(n).padStart(2, "0");
const escape = (text) => text.replace(/([\\,;])/g, "\\$1");
const dateCode = (date) => `${date.getUTCFullYear()}${two(date.getUTCMonth() + 1)}${two(date.getUTCDate())}`;

/** The file's text. Each event starts on its first weekday from `from` on. */
export function weeklyCalendar({ schedule, club, place, url, from = new Date() }) {
  const stamp = `${dateCode(from)}T000000Z`;
  const events = schedule
    .filter((slot) => Number.isInteger(slot.weekday))
    .flatMap((slot) => {
      const first = new Date(from);
      first.setUTCDate(first.getUTCDate() + ((slot.weekday - first.getUTCDay() + 7) % 7));
      const code = DAY_CODES[slot.weekday];
      return [
        "BEGIN:VEVENT",
        `UID:${code.toLowerCase()}@tourdecoffee`,
        `DTSTAMP:${stamp}`,
        `DTSTART;TZID=America/New_York:${dateCode(first)}T${two(slot.hour)}${two(slot.minute)}00`,
        `DURATION:PT${HOURS_BLOCKED}H`,
        `RRULE:FREQ=WEEKLY;BYDAY=${code}`,
        `SUMMARY:${escape(club)}`,
        `LOCATION:${escape(place)}`,
        `URL:${url}`,
        "END:VEVENT",
      ];
    });
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${club}//Weekly runs//EN`,
    ...NEW_YORK,
    ...events,
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
