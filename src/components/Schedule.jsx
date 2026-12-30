import SectionHeader from "./ui/SectionHeader";
import { describeWeek } from "../lib/schedule";
import { CALENDAR_PATH } from "../lib/routes";
import { SCHEDULE, USUAL_PACE } from "../content/site";
import "./Schedule.css";

/** Home page: the weekly pattern in one sentence, and the way to the calendar. */
export default function Schedule() {
  return (
    <section id="schedule" className="section schedule">
      <div className="container">
        <SectionHeader title="When to show up">
          {describeWeek(SCHEDULE)}, at the Apple Store on 5th Ave, plus the occasional Friday and Sunday. We average about{" "}
          {USUAL_PACE}. All paces welcome.
        </SectionHeader>
        <a className="btn" href={`${import.meta.env.BASE_URL}${CALENDAR_PATH}`}>
          See the calendar
        </a>
      </div>
    </section>
  );
}
