import SectionHeader from "./ui/SectionHeader";
import { schedule } from "../data";
import "./Schedule.css";

export default function Schedule() {
  return (
    <section id="schedule" className="section schedule">
      <div className="container">
        <SectionHeader title="When to show up">
          Apple Store, 5th Ave. Yes, the glass cube. All paces welcome.
        </SectionHeader>
        <ul className="schedule__days">
          {schedule.map((slot) => (
            <li className="schedule__day" key={slot.day}>
              <h3 className="schedule__name">{slot.full}</h3>
              <p className="schedule__time">{slot.time}</p>
              {slot.type === "theme" && <p className="label label--accent">Theme run</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
