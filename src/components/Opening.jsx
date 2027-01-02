import { memo, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import CrewPhotos from "./CrewPhotos";
import { EmblemDrawing, EmblemTally } from "./Emblem";
import NextRun from "./NextRun";
import WeekStrip from "./WeekStrip";
import { useEmblem } from "../hooks/useEmblem";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useScrollProgress } from "../hooks/useScrollProgress";
import { cx } from "../lib/cx";
import { beatProgress, coverRadius, DRAW_BEAT, IRIS_BEAT, irisRadius } from "../lib/opening";
import { LINKS } from "../content/site";
import wordmark from "../assets/tdc-title.webp";
import "./Opening.css";

// The stage is pinned only when motion is welcome and one screen can hold
// it. Otherwise the same parts sit in the page in order, with no scroll effect.
const PINNED = "(prefers-reduced-motion: no-preference) and (min-height: 34rem)";
// On a wide, tall enough screen the photo and the copy sit side by side.
const SPLIT = "(min-width: 80rem) and (min-height: 45rem)";

// The photo drifts toward the cube by this much of its size as the iris closes.
const ZOOM = 0.1;

/** What the club is, when it next meets and where to join. */
const Pitch = memo(function Pitch() {
  return (
    <div className="pitch">
      <p className="label">NYC run club, est. 2024</p>
      <p className="pitch__lede">
        <span>Meet at the Apple Store on 5th Ave at 6:30&nbsp;AM.</span>{" "}
        <span>Bring your friends.</span>
      </p>
      <WeekStrip />
      <NextRun />
      <div className="pitch__actions">
        <a className="btn" href={LINKS.strava} target="_blank" rel="noopener noreferrer">
          Join on Strava
        </a>
        <a className="btn" href={LINKS.instagram} target="_blank" rel="noopener noreferrer">
          Follow on Instagram
        </a>
      </div>
    </div>
  );
});

/**
 * The top of the home page. The crew photo comes first. Scrolling closes an
 * iris on the photo, onto the spot where it was taken, and the ring that is
 * left is the meeting point of the emblem: every logged run is then drawn
 * from it as the scroll goes on, and taken back as it reverses.
 *
 * Layouts: "split" (photo left, copy right), "stacked" (photo above the
 * name) and "static" (no pinning: photo, name, finished emblem).
 */
export default function Opening() {
  const pinned = useMediaQuery(PINNED);
  const wide = useMediaQuery(SPLIT);
  const layout = !pinned ? "static" : wide ? "split" : "stacked";

  const { emblem, canvasRef, line, status, drawTo } = useEmblem();
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const stillRef = useRef(null);
  const photoRef = useRef(null);
  const zoomRef = useRef(null);
  const edgeRef = useRef(null);
  const originRef = useRef(null);
  const iris = useRef({ x: 0, y: 0, open: 0, closed: 0, progress: 0 });

  /** Put the iris and the drawing where scroll position `progress` says. */
  const show = useCallback(
    (progress) => {
      const { x, y, open, closed } = iris.current;
      iris.current.progress = progress;
      const t = beatProgress(progress, IRIS_BEAT);
      const radius = irisRadius(t, open, closed);

      // Closed, the photo is gone and the emblem's own ring is what remains.
      stillRef.current.style.visibility = t >= 1 ? "hidden" : "";
      photoRef.current.style.clipPath = t > 0 ? `circle(${radius}px at ${x}px ${y}px)` : "";
      zoomRef.current.style.transformOrigin = `${x}px ${y}px`;
      zoomRef.current.style.transform = t > 0 ? `scale(${1 + ZOOM * t})` : "";
      const edge = edgeRef.current.style;
      edge.opacity = t > 0 ? 1 : 0;
      edge.width = edge.height = `${2 * radius}px`;
      edge.transform = `translate(${x - radius}px, ${y - radius}px)`;

      drawTo(beatProgress(progress, DRAW_BEAT));
    },
    [drawTo]
  );

  useScrollProgress(trackRef, stageRef, show, pinned);

  // The iris closes on the emblem's meeting point, wherever the layout puts it.
  useLayoutEffect(() => {
    if (!pinned) return undefined;

    const measure = () => {
      const still = stillRef.current.getBoundingClientRect();
      const origin = originRef.current?.getBoundingClientRect();
      // Until the drawing has loaded, aim near where the cube will be.
      const x = origin ? origin.left + origin.width / 2 - still.left : still.width * 0.45;
      const y = origin ? origin.top + origin.height / 2 - still.top : still.height * 0.4;
      Object.assign(iris.current, {
        x,
        y,
        open: coverRadius(x, y, still.width, still.height),
        closed: origin ? origin.width / 2 : 6,
      });
      show(iris.current.progress);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, [pinned, layout, emblem, show]);

  // Not pinned: the photo stays whole and the emblem is shown finished.
  useEffect(() => {
    if (pinned) return;
    for (const ref of [stillRef, photoRef, zoomRef, edgeRef]) ref.current.removeAttribute("style");
    drawTo(1);
  }, [pinned, drawTo]);

  const waiting = pinned && status === "waiting";
  const runCount = emblem?.totals.runs;

  return (
    <section id="top" className={cx("opening", `opening--${layout}`)}>
      {/* The track is the scroll distance; the stage is the one screen pinned inside it. */}
      <div ref={trackRef} className="opening__track">
        <div ref={stageRef} className="opening__stage">
          <div ref={stillRef} className="opening__still">
            <figure ref={photoRef} className="opening__photo">
              <div ref={zoomRef} className="opening__zoom">
                <CrewPhotos />
              </div>
            </figure>
            <span ref={edgeRef} className="opening__iris-edge" aria-hidden="true" />
          </div>

          <div className="opening__emblem">
            <EmblemDrawing emblem={emblem} canvasRef={canvasRef} originRef={originRef} />
          </div>

          <div className="opening__copy">
            <h1 className="opening__title">
              <img src={wordmark} alt="Tour de Coffee" width={800} height={534} />
            </h1>

            {layout === "split" && <Pitch />}

            {/* Before the first scroll this slot holds the next run, the way
                to join (on a phone, where the pitch is further down) and
                what scrolling does. After it, the slot is the tally that
                counts with the drawing. */}
            <div className="opening__slot">
              {pinned && (
                <div className="opening__cue" aria-hidden={!waiting}>
                  {layout === "stacked" && (
                    <>
                      <NextRun />
                      <a
                        className="link opening__join"
                        href={LINKS.strava}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Join on Strava
                      </a>
                    </>
                  )}
                  <p className="label label--muted">
                    Scroll to draw {runCount ? `all ${runCount} runs` : "every run"}
                  </p>
                </div>
              )}
              <div className="opening__tally" aria-hidden={waiting}>
                <EmblemTally
                  emblem={emblem}
                  line={line}
                  status={status}
                  note={layout === "split"}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {layout !== "split" && (
        <div className="opening__after container">
          <Pitch />
        </div>
      )}
    </section>
  );
}
