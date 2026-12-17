import { lazy, Suspense } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import About from "./components/About";
import Schedule from "./components/Schedule";
import Stats from "./components/Stats";
import CoffeeLog from "./components/CoffeeLog";
import Instagram from "./components/Instagram";
import Merch from "./components/Merch";
import Footer from "./components/Footer";
import { MARQUEE_BOTTOM, MARQUEE_TOP } from "./data";
import "./App.css";

// The journal pulls in Leaflet and react-leaflet, the heaviest dependencies
// on the page. It loads in its own chunk so the first paint stays light.
const Journal = lazy(() => import("./components/Journal"));

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Marquee text={MARQUEE_TOP} duration={45} />
        <About />
        <Schedule />
        <Suspense fallback={<section id="journal" className="section journal-loading" aria-busy="true" />}>
          <Journal />
        </Suspense>
        <Stats />
        <Marquee text={MARQUEE_BOTTOM} duration={60} reverse />
        <CoffeeLog />
        <Instagram />
        <Merch />
      </main>
      <Footer />
    </>
  );
}
