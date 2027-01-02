import { lazy, Suspense } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import { viewFromPath } from "./lib/routes";

// The home page is what most visitors open, so it ships in the main bundle.
const CalendarPage = lazy(() => import("./pages/CalendarPage"));

export default function App() {
  const view = viewFromPath(window.location.pathname);

  // The footer waits for the calendar, or it would start at the top and jump.
  return (
    <>
      <Navbar view={view} />
      {view === "calendar" ? (
        <Suspense fallback={<main aria-busy="true" />}>
          <CalendarPage />
          <Footer />
        </Suspense>
      ) : (
        <>
          <HomePage />
          <Footer />
        </>
      )}
    </>
  );
}
