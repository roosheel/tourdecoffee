import { lazy, Suspense } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import { viewFromPath } from "./lib/routes";

// The home page is what most visitors open, so it ships in the main bundle.
const CalendarPage = lazy(() => import("./pages/CalendarPage"));

export default function App() {
  const view = viewFromPath(window.location.pathname);

  return (
    <>
      <Navbar view={view} />
      {view === "calendar" ? (
        <Suspense fallback={<main aria-busy="true" />}>
          <CalendarPage />
        </Suspense>
      ) : (
        <HomePage />
      )}
      <Footer />
    </>
  );
}
