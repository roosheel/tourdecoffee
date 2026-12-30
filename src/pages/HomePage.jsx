import { lazy, Suspense } from "react";
import Opening from "../components/Opening";
import Schedule from "../components/Schedule";
import Stats from "../components/Stats";
import CoffeeLog from "../components/CoffeeLog";
import Instagram from "../components/Instagram";
import Merch from "../components/Merch";
import { useScrollToHash } from "../hooks/useScrollToHash";
import { SHOW_INSTAGRAM } from "../content/site";
import "./HomePage.css";

// The journal pulls in Leaflet and react-leaflet, the heaviest dependencies
// on the page. It loads in its own chunk so the first paint stays light.
const Journal = lazy(() => import("../components/Journal"));

export default function HomePage() {
  useScrollToHash();

  return (
    <main>
      <Opening />
      <Schedule />
      <Suspense fallback={<section id="journal" className="section journal-loading" aria-busy="true" />}>
        <Journal />
      </Suspense>
      <Stats />
      <CoffeeLog />
      {SHOW_INSTAGRAM && <Instagram />}
      <Merch />
    </main>
  );
}
