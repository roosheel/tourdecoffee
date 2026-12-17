import SectionHeader from "../components/ui/SectionHeader";
import Calendar from "../components/Calendar";
import { describeWeek } from "../lib/schedule";
import { SCHEDULE } from "../content/site";
import "./CalendarPage.css";

/** The calendar on its own page, at calendar/. */
export default function CalendarPage() {
  return (
    <main className="calendar-page">
      <div className="container">
        <SectionHeader title="Calendar" level={1}>
          {describeWeek(SCHEDULE)}, at the Apple Store cube on 5th Ave. Every run we have completed
          is on the day we ran it.
        </SectionHeader>
        <Calendar />
      </div>
    </main>
  );
}
