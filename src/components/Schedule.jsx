import SectionHeader from "./ui/SectionHeader";
import { SCHEDULE } from "../content/site";
import "./Schedule.css";

export default function Schedule() {
  return (
    <section id="schedule" className="section schedule">
      <div className="container">
        <SectionHeader title="When to show up">
          Apple Store, 5th Ave. Yes, the glass cube. All paces welcome.
        </SectionHeader>
        <ul className="schedule__days">
          {SCHEDULE.map((slot) => (
            <li className="schedule__day" key={slot.day}>
              <h3 className="schedule__name">{slot.day}</h3>
              <p className="schedule__time">{slot.time}</p>
              {slot.theme && <p className="label label--accent">Theme run</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
