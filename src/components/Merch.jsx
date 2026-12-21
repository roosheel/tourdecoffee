import "./Merch.css";

const BASE = import.meta.env.BASE_URL;
// Both files are drawn from the run data on every build (scripts/publish).
const POSTER = { file: `${BASE}poster/tour-de-coffee.png`, preview: `${BASE}poster/preview.png` };

export default function Merch() {
  return (
    <section id="merch" className="section section--night merch">
      <div className="container merch__grid">
        <a className="merch__poster" href={POSTER.file} target="_blank" rel="noopener noreferrer">
          <img
            src={POSTER.preview}
            alt="Poster: a line drawing of every Tour de Coffee route, framed top and bottom by a Greek key border"
            width={900}
            height={1200}
            loading="lazy"
          />
        </a>
        <div className="merch__copy">
          <h2 className="merch__title">Merch incoming.</h2>
          <p>
            Tees, hats, probably a tote bag because this is still New York. Until then, the poster
            is free. It has every run we have logged, and it redraws itself after each new one.
          </p>
          <a className="btn btn--on-dark" href={POSTER.file} download>
            Download the poster
          </a>
          <p className="merch__spec">18 x 24 in at 300 dpi. PNG, about 2 MB.</p>
        </div>
      </div>
    </section>
  );
}
