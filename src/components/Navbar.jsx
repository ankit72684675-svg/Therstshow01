import { useCallback, useEffect, useRef, useState } from "react";
import logo from "../assets/logo 1.png";
import "./Navbar.css";

const DESKTOP_MIN = 1101; // must match the media query in Navbar.css
const SUBSCRIBE_URL = "#"; // put your YouTube / subscribe link here

const LINKS = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Episodes", id: "episodes" },
  { label: "Live", id: "live" },
  { label: "Studio", id: "studio" },
  { label: "Partners", id: "partners" },
  { label: "Recognition", id: "recognition" },
  { label: "Careers", id: "careers" },
  { label: "Contact", id: "contact" },
];

export default function Navbar() {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);

  const scrollToSection = useCallback((id) => {
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    const offset = headerRef.current?.offsetHeight ?? 80;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: "smooth" });
  }, []);

  const handleLinkClick = (e, id) => {
    e.preventDefault();
    setActive(id);
    setOpen(false);
    scrollToSection(id);
  };

  // Scroll spy: only active once matching sections exist on the page
  useEffect(() => {
    const onScroll = () => {
      const offset = (headerRef.current?.offsetHeight ?? 80) + 40;
      let current = "home";
      let found = false;
      for (const { id } of LINKS) {
        const el = document.getElementById(id);
        if (!el) continue;
        found = true;
        if (el.getBoundingClientRect().top <= offset) current = id;
      }
      if (found) setActive(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on Escape or when resizing up to desktop
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= DESKTOP_MIN) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const external = SUBSCRIBE_URL.startsWith("http");
  const subscribeProps = {
    href: SUBSCRIBE_URL,
    ...(external ? { target: "_blank", rel: "noopener noreferrer" } : {}),
  };

  const renderLinks = () =>
    LINKS.map(({ label, id }) => (
      <li key={id}>
        <a
          href={`#${id}`}
          className={`rst-link${active === id ? " is-active" : ""}`}
          aria-current={active === id ? "page" : undefined}
          onClick={(e) => handleLinkClick(e, id)}
        >
          {label}
        </a>
      </li>
    ));

  return (
    <>
      <header className="rst-navbar" ref={headerRef}>
        <div className="rst-navbar__inner">
          <a
            className="rst-navbar__logo"
            href="#home"
            aria-label="The RST SHOW - Home"
            onClick={(e) => handleLinkClick(e, "home")}
          >
            <img src={logo} alt="The RST SHOW" draggable="false" />
          </a>

          <nav className="rst-navbar__links" aria-label="Primary">
            <ul>{renderLinks()}</ul>
          </nav>

          <a className="rst-subscribe rst-subscribe--desktop" {...subscribeProps}>
            Subscribe
          </a>

          <button
            type="button"
            className={`rst-burger${open ? " is-open" : ""}`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="rst-mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        <div
          id="rst-mobile-menu"
          className={`rst-mobile${open ? " is-open" : ""}`}
        >
          <ul>{renderLinks()}</ul>
          <a className="rst-subscribe rst-subscribe--mobile" {...subscribeProps}>
            Subscribe
          </a>
        </div>
      </header>

      {/* Keeps page content from sitting under the fixed navbar */}
      <div className="rst-navbar-spacer" aria-hidden="true" />
    </>
  );
}
 