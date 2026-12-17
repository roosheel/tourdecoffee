import SectionHeader from "./ui/SectionHeader";
import Figures from "./ui/Figures";
import { groupRunsByShop } from "../lib/shops";
import { ABOUT_FIGURES, USUAL_PACE } from "../content/site";
import { runs } from "../data";
import "./About.css";

const figures = [
  ABOUT_FIGURES.frequency,
  { value: groupRunsByShop(runs).length, name: "shops so far" },
  ABOUT_FIGURES.groupSize,
  ABOUT_FIGURES.startTime,
];

export default function About() {
  return (
    <section id="about" className="section about">
      <div className="container">
        <SectionHeader title="What&rsquo;s the deal?" />
        <div className="about__story prose">
          <p>
            Tour de Coffee started because we got tired of running in circles. So we started
            running to coffee shops instead. Every run starts at the Apple Store on 5th Ave and
            ends somewhere new.
          </p>
          <p>
            Nobody checks splits. The group averages about {USUAL_PACE}. It&rsquo;s 5 to 20 people
            who like starting the day moving and ending it caffeinated. If that&rsquo;s you, just
            show up. Seriously. We&rsquo;re nice.
          </p>
        </div>
        <Figures items={figures} />
      </div>
    </section>
  );
}
