import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import MobileMenu from "./MobileMenu";
import { useScrolled } from "../hooks/useScrolled";
import { cx } from "../lib/cx";
import { LINKS, NAV_ITEMS } from "../content/site";
import cupLogo from "../assets/tdc-logo.png";
import "./Navbar.css";

const MENU_ID = "site-menu";

function NavList({ side }) {
  return (
    <ul className={cx("site-nav", `site-nav--${side}`)}>
      {NAV_ITEMS.filter((item) => item.side === side).map((item) => (
        <li key={item.id}>
          <a className="site-nav__link label" href={`#${item.id}`}>
            {item.label}
          </a>
        </li>
      ))}
      {side === "right" && (
        <li className="site-nav__item--cta">
          <a
            className="site-nav__cta btn btn--small"
            href={LINKS.strava}
            target="_blank"
            rel="noopener noreferrer"
          >
            Join on Strava
          </a>
        </li>
      )}
    </ul>
  );
}

export default function Navbar() {
  const scrolled = useScrolled();
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef(null);

  const closeMenu = () => {
    setMenuOpen(false);
    toggleRef.current?.focus();
  };

  return (
    <>
      <header className={cx("site-header", scrolled && "site-header--solid")}>
        <nav className="site-header__bar" aria-label="Primary">
          <NavList side="left" />
          <a className="site-header__brand" href="#top" aria-label="Tour de Coffee, back to top">
            <img src={cupLogo} alt="" width={480} height={480} />
          </a>
          <NavList side="right" />
          <button
            ref={toggleRef}
            type="button"
            className="site-header__menu-toggle"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls={MENU_ID}
            onClick={() => setMenuOpen(true)}
          >
            <Plus size={26} strokeWidth={1.25} aria-hidden="true" />
          </button>
        </nav>
      </header>
      <MobileMenu id={MENU_ID} open={menuOpen} onClose={closeMenu} />
    </>
  );
}
