import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import MobileMenu from "./MobileMenu";
import { useScrolled } from "../hooks/useScrolled";
import { cx } from "../lib/cx";
import { menuHref, sectionHref } from "../lib/routes";
import { LINKS, MENU_ITEMS } from "../content/site";
import cupLogo from "../assets/tdc-logo-small.webp";
import "./Navbar.css";

const MENU_ID = "site-menu";
const BASE = import.meta.env.BASE_URL;

function NavList({ side, view }) {
  return (
    <ul className={cx("site-nav", `site-nav--${side}`)}>
      {MENU_ITEMS.filter((item) => item.side === side).map((item) => (
        <li key={item.id}>
          <a
            className="site-nav__link label"
            href={menuHref(item, view, BASE)}
            aria-current={item.isPage && item.id === view ? "page" : undefined}
          >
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

/** `view` is the page being shown ("home" or "calendar"). */
export default function Navbar({ view }) {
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
          <NavList side="left" view={view} />
          <a className="site-header__brand" href={sectionHref("top", view, BASE)} aria-label="Tour de Coffee, home">
            <img src={cupLogo} alt="" width={204} height={204} />
          </a>
          <NavList side="right" view={view} />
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
      <MobileMenu id={MENU_ID} open={menuOpen} onClose={closeMenu} view={view} />
    </>
  );
}
