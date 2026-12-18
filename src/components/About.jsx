import SectionHeader from "./ui/SectionHeader";
import Figures from "./ui/Figures";
import { ABOUT_FIGURES } from "../content/site";
import { shops } from "../shops";
import "./About.css";

const figures = [
  ABOUT_FIGURES.frequency,
  { value: shops.length, name: "shops so far" },
  ABOUT_FIGURES.groupSize,
  ABOUT_FIGURES.pace,
];

export default function About() {
  return (
    <section id="about" className="section about">
      <div className="container">
        <SectionHeader title="What&rsquo;s the deal?" />
        <div className="about__story prose">
          <p>
            Tour de Coffee started because we got tired of running in circles. So we started
            running to coffee shops instead. Runs start at the Apple Store on 5th Ave and almost
            always end somewhere new.
          </p>
          <p>
            Nobody checks splits. It&rsquo;s 5 to 20 people who like starting the day moving and
            ending it caffeinated. If that&rsquo;s you, just show up. Seriously. We&rsquo;re nice.
          </p>
        </div>
        <Figures items={figures} />
      </div>
    </section>
  );
}
