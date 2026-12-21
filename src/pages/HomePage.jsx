import Opening from "../components/Opening";
import About from "../components/About";
import Atlas from "../components/atlas/Atlas";
import Instagram from "../components/Instagram";
import Merch from "../components/Merch";
import { useScrollToHash } from "../hooks/useScrollToHash";
import { SHOW_INSTAGRAM } from "../content/site";

export default function HomePage() {
  useScrollToHash();

  return (
    <main>
      <Opening />
      <About />
      <Atlas />
      {SHOW_INSTAGRAM && <Instagram />}
      <Merch />
    </main>
  );
}
