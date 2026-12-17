import SectionHeader from "./ui/SectionHeader";
import { LINKS } from "../content/site";
import "./Merch.css";

const BASE = import.meta.env.BASE_URL;
// Both files are drawn from the run data on every build (scripts/publish).
const POSTER = { file: `${BASE}poster/tour-de-coffee.png`, preview: `${BASE}poster/preview.png` };

export default function Merch() {
  return (
    <section id="merch" className="section section--night merch">
      <div className="container">
        <SectionHeader title="Merch incoming.">
          Tees, hats, probably a tote bag because this is still New York. Until then, there is the
          poster: every run we have logged, redrawn after each new one.
        </SectionHeader>

        <a className="merch__poster" href={POSTER.file} target="_blank" rel="noopener noreferrer">
          <img
            src={POSTER.preview}
            alt="Poster: a line drawing of every Tour de Coffee route, framed top and bottom by a Greek key border"
            width={900}
            height={1200}
            loading="lazy"
          />
        </a>

        <div className="merch__actions">
          <a className="btn btn--on-dark" href={POSTER.file} download>
            Download the poster
          </a>
          <a
            className="btn btn--on-dark"
            href={LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get notified on Instagram
          </a>
        </div>
        <p className="merch__spec">18 x 24 in at 300 dpi. PNG, about 2 MB.</p>
      </div>
    </section>
  );
}
