import { lazy, Suspense } from "react";
import Opening from "../components/Opening";
import Stats from "../components/Stats";
import CoffeeLog from "../components/CoffeeLog";
import Instagram from "../components/Instagram";
import Merch from "../components/Merch";
import { useScrollToHash } from "../hooks/useScrollToHash";
import { firstScreenDone } from "../lib/firstScreen";
import { runIdFromPath } from "../lib/runs";
import { SHOW_INSTAGRAM } from "../content/site";
import "./HomePage.css";

// The journal pulls in Leaflet and react-leaflet, the heaviest dependencies
// on the page. It loads in its own chunk, after everything the first screen
// needs, unless the address points further down the page.
const Journal = lazy(async () => {
  if (!window.location.hash && runIdFromPath(window.location.pathname) === null) await firstScreenDone();
  return import("../components/Journal");
});

export default function HomePage() {
  useScrollToHash();

  return (
    <main>
      <Opening />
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
