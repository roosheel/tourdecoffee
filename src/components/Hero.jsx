import { EmblemDrawing, EmblemTally } from "./Emblem";
import NextRun from "./NextRun";
import { useEmblem } from "../hooks/useEmblem";
import { INSTAGRAM_HANDLE, LINKS } from "../content/site";
import wordmark from "../assets/tdc-title.png";
import "./Hero.css";

export default function Hero() {
  const { emblem, canvasRef, line, done, replay } = useEmblem();

  return (
    <section id="top" className="hero">
      <div className="hero__inner container">
        <h1 className="hero__title">
          <img src={wordmark} alt="Tour de Coffee" width={800} height={534} />
        </h1>

        <div className="hero__emblem">
          <EmblemDrawing emblem={emblem} canvasRef={canvasRef} />
        </div>

        <div className="hero__tally">
          <EmblemTally emblem={emblem} line={line} done={done} onReplay={replay} />
        </div>

        <div className="hero__body">
          <p className="label">NYC run club, est. whenever</p>
          <p className="hero__lede">
            We meet at the Apple Store cube on 5th Ave early in the morning and run to a different
            coffee shop every single time. That&rsquo;s the whole thing.
          </p>
          <NextRun />
          <div className="hero__actions">
            <a className="btn" href={LINKS.strava} target="_blank" rel="noopener noreferrer">
              Join on Strava
            </a>
            <a className="btn" href={LINKS.instagram} target="_blank" rel="noopener noreferrer">
              {INSTAGRAM_HANDLE}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
