import SectionHeader from "./ui/SectionHeader";
import Figures from "./ui/Figures";
import Stars from "./ui/Stars";
import { summarizeRuns } from "../lib/runStats";
import { shopName } from "../lib/runs";
import { runs } from "../data";
import "./Stats.css";

const summary = summarizeRuns(runs);

const figures = [
  { name: "Total miles", value: summary.totalMiles },
  { name: "Unique shops", value: summary.uniqueShops },
  { name: "Avg distance", value: `${summary.avgDistance} mi` },
  { name: "Total runs", value: summary.totalRuns },
];

function Panel({ title, children }) {
  return (
    <section className="stats__panel">
      <h3 className="stats__panel-title label">{title}</h3>
      <ul>{children}</ul>
    </section>
  );
}

function Row({ name, note, children }) {
  return (
    <li className="stats__row">
      <span className="stats__row-name">
        {name}
        {note && <span className="stats__row-note">{note}</span>}
      </span>
      <span className="stats__row-value">{children}</span>
    </li>
  );
}

export default function Stats() {
  return (
    <section id="stats" className="section section--panel stats">
      <div className="container">
        <SectionHeader title="By the numbers">
          {summary.totalRuns} runs and counting.
        </SectionHeader>

        <Figures items={figures} />

        <div className="stats__panels">
          <Panel title="Records">
            <Row name="Longest run" note={shopName(summary.longest.name)}>
              {summary.longest.distance.toFixed(1)} mi
            </Row>
            <Row name="Shortest run" note={shopName(summary.shortest.name)}>
              {summary.shortest.distance.toFixed(1)} mi
            </Row>
          </Panel>

          <Panel title="Most visited">
            {summary.mostVisited.map((shop, i) => (
              <Row key={`${shop.name}-${i}`} name={shop.name}>
                {shop.count}x
              </Row>
            ))}
          </Panel>

          {summary.topRated.length > 0 && (
            <Panel title="Top rated">
              {summary.topRated.map((run) => (
                <Row key={run.id} name={shopName(run.name)}>
                  <Stars value={run.stars} size={11} />
                </Row>
              ))}
            </Panel>
          )}

          {summary.topHoods.length > 0 && (
            <Panel title="Top neighborhoods">
              {summary.topHoods.map((hood) => (
                <Row key={hood.name} name={hood.name}>
                  {hood.count} runs
                </Row>
              ))}
            </Panel>
          )}
        </div>
      </div>
    </section>
  );
}
