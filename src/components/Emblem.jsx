import { memo } from "react";
import { MEETING_SPOT } from "../content/site";
import { cx } from "../lib/cx";
import "./Emblem.css";

const percent = (value, of) => `${(value / of) * 100}%`;

/**
 * Every logged run, drawn from the meeting point in the order it was run.
 * The newest run is in orange. State comes from the useEmblem hook.
 * `originRef` is attached to the ring on the meeting point, for a caller
 * that needs to know where it is on screen.
 */
export const EmblemDrawing = memo(function EmblemDrawing({ emblem, canvasRef, originRef }) {
  // Hold the drawing's shape before the data arrives, so nothing jumps.
  if (!emblem) return <div className="emblem emblem--loading" aria-hidden="true" />;

  const { totals, origin, middleX, width, height } = emblem;

  return (
    <div
      className="emblem"
      style={{
        aspectRatio: `${width} / ${height}`,
        // Center on where most runs go, not on the frame's outer edges.
        translate: percent(width / 2 - middleX, width),
      }}
    >
      <canvas
        ref={canvasRef}
        className="emblem__canvas"
        role="img"
        aria-label={`Line drawing of all ${totals.runs} Tour de Coffee runs. Together the routes trace the shape of Manhattan, with a few crossing to Brooklyn, Queens and the Bronx.`}
      />
      <span
        ref={originRef}
        className="emblem__origin"
        style={{ left: percent(origin[0], width), top: percent(origin[1], height) }}
      >
        <span className="emblem__origin-name label">{MEETING_SPOT}</span>
      </span>
    </div>
  );
});

const NO_RUNS = {
  totals: { runs: 0, miles: 0, firstDate: "Jan 00, 0000", lastDate: "Jan 00, 0000" },
  lines: [{ miles: 0, date: "Jan 00, 0000" }],
};

/**
 * Runs, miles and date. While the emblem is drawing they count up with it;
 * when it is done they are the club's totals. `note` adds the line that
 * explains the drawing.
 */
export function EmblemTally({ emblem, line, status, note = false }) {
  // Until the data arrives the same lines hold the tally's place, unseen.
  const { totals, lines } = emblem ?? NO_RUNS;
  const current = lines[line];
  const done = status === "done";

  return (
    <div className={cx("tally", !emblem && "tally--loading")} aria-hidden={!emblem}>
      <dl>
        <div className="tally__row">
          <dt>Runs</dt>
          <dd>{done ? totals.runs : line + 1}</dd>
        </div>
        <div className="tally__row">
          <dt>Miles</dt>
          <dd>{(done ? totals.miles : current.miles).toFixed(1)}</dd>
        </div>
        <div className="tally__row">
          <dt>{done ? "Latest" : "Date"}</dt>
          <dd>{done ? totals.lastDate : current.date}</dd>
        </div>
      </dl>
      {note && (
        <p className="tally__note">
          Every line is a run since {totals.firstDate}. The orange one is the latest.
        </p>
      )}
    </div>
  );
}
