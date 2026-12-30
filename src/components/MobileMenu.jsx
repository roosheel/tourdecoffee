import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cx } from "../lib/cx";
import { menuHref } from "../lib/routes";
import { LINKS, MENU_ITEMS } from "../content/site";
import "./MobileMenu.css";

/** Full-height dark panel that slides in from the right on small screens. */
export default function MobileMenu({ id, open, onClose, view }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    closeRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <div id={id} className={cx("mobile-menu", open && "mobile-menu--open")} inert={!open}>
      <button
        type="button"
        className="mobile-menu__backdrop"
        aria-label="Close menu"
        tabIndex={-1}
        onClick={onClose}
      />
      <div className="mobile-menu__panel" role="dialog" aria-modal="true" aria-label="Menu">
        <button
          ref={closeRef}
          type="button"
          className="mobile-menu__close"
          aria-label="Close menu"
          onClick={onClose}
        >
          <X size={26} strokeWidth={1.25} aria-hidden="true" />
        </button>
        <ul className="mobile-menu__links">
          {MENU_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                className="mobile-menu__link"
                href={menuHref(item, view, import.meta.env.BASE_URL)}
                aria-current={item.isPage && item.id === view ? "page" : undefined}
                onClick={onClose}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mobile-menu__actions">
          <a
            className="btn btn--on-dark"
            href={LINKS.strava}
            target="_blank"
            rel="noopener noreferrer"
          >
            Join on Strava
          </a>
          <a
            className="btn btn--on-dark"
            href={LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
        </div>
      </div>
    </div>
  );
}
