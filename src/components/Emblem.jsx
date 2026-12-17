import "./Emblem.css";

const percent = (value, of) => `${(value / of) * 100}%`;

/**
 * Every logged run, drawn from the meeting point in the order it was run.
 * The newest run is in orange. State comes from the useEmblem hook.
 */
export function EmblemDrawing({ emblem, canvasRef }) {
  // Hold the drawing's shape before the data arrives, so nothing jumps.
  if (!emblem) return <div className="emblem emblem--loading" aria-hidden="true" />;

  const { totals, origin, width, height } = emblem;

  return (
    <div className="emblem" style={{ aspectRatio: `${width} / ${height}` }}>
      <canvas
        ref={canvasRef}
        className="emblem__canvas"
        role="img"
        aria-label={`Line drawing of all ${totals.runs} Tour de Coffee runs. Together the routes trace the shape of Manhattan, with a few crossing to Brooklyn, Queens and the Bronx.`}
      />
      <span
        className="emblem__origin"
        style={{ left: percent(origin[0], width), top: percent(origin[1], height) }}
      >
        <span className="emblem__origin-name label">The cube</span>
      </span>
    </div>
  );
}

/** Runs, miles and date, counting up while the emblem draws. */
export function EmblemTally({ emblem, line, done, onReplay }) {
  if (!emblem) return null;

  const { totals, lines } = emblem;
  const current = lines[line];

  return (
    <div className="tally">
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
      <p className="tally__note">
        Every line is a run since {totals.firstDate}. The orange one is the latest.{" "}
        {done && (
          <button type="button" className="link" onClick={onReplay}>
            Draw it again
          </button>
        )}
      </p>
    </div>
  );
}
