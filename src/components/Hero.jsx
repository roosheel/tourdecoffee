import { ChevronDown } from "lucide-react";
import { useSlideshow } from "../hooks/useSlideshow";
import { cx } from "../lib/cx";
import { HERO_SLIDES, INSTAGRAM_HANDLE, LINKS } from "../content/site";
import wordmark from "../assets/tdc-title-light.png";
import "./Hero.css";

export default function Hero() {
  const [current, setCurrent] = useSlideshow(HERO_SLIDES.length);

  return (
    <section id="top" className="hero">
      <div className="hero__slides">
        {HERO_SLIDES.map((slide, i) => (
          <img
            key={slide.src}
            className={cx("hero__slide", i === current && "hero__slide--current")}
            src={slide.src}
            alt={slide.alt}
            aria-hidden={i !== current}
            style={{ objectPosition: slide.position }}
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : undefined}
          />
        ))}
      </div>

      <div className="hero__content">
        <h1 className="hero__title">
          <img src={wordmark} alt="Tour de Coffee" width={800} height={534} />
        </h1>
        <p className="hero__kicker label">NYC run club, est. whenever</p>
        <p className="hero__lede">
          We meet at the Apple Store on 5th Ave at 6:30am and run to a different coffee shop every
          single time. That&rsquo;s the whole thing.
        </p>
        <div className="hero__actions">
          <a
            className="btn btn--on-dark"
            href={LINKS.strava}
            target="_blank"
            rel="noopener noreferrer"
          >
            Join on Strava
          </a>
          <a
            className="btn btn--on-dark"
            href={LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            {INSTAGRAM_HANDLE}
          </a>
        </div>
      </div>

      {HERO_SLIDES.length > 1 && (
        <div className="hero__indicators" role="group" aria-label="Choose photo">
          {HERO_SLIDES.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              className="hero__indicator"
              aria-label={`Photo ${i + 1} of ${HERO_SLIDES.length}`}
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>
      )}

      <a className="hero__scroll" href="#about" aria-label="Scroll to about">
        <ChevronDown size={22} strokeWidth={1.25} aria-hidden="true" />
      </a>
    </section>
  );
}
