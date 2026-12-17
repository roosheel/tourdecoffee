import SectionHeader from "./ui/SectionHeader";
import { LINKS } from "../content/site";
import cupLogo from "../assets/tdc-logo.png";
import "./Merch.css";

export default function Merch() {
  return (
    <section id="merch" className="section section--night merch">
      <div className="container">
        <img className="merch__cup" src={cupLogo} alt="" width={480} height={480} loading="lazy" />
        <p className="merch__status label">Coming soon</p>
        <SectionHeader title="Merch incoming.">
          Tees, hats, probably a tote bag because this is still New York. Follow us on Instagram to
          know when it drops.
        </SectionHeader>
        <a
          className="btn btn--on-dark"
          href={LINKS.instagram}
          target="_blank"
          rel="noopener noreferrer"
        >
          Get notified on Instagram
        </a>
      </div>
    </section>
  );
}
