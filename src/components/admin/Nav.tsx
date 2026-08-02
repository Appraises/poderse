"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Hamburger, Logout, useAuth, useNav } from "@payloadcms/ui";
import NavIcon from "./NavIcons";
import { NAV_SECTIONS, visibleSections } from "./navItems";

// Custom admin navigation. Payload's template expects the custom Nav to render
// the same outer structure as the default sidebar; otherwise the sidebar loses
// width, scrolling and toggle behavior.
export default function Nav() {
  const { user } = useAuth();
  const { hydrated, navOpen, navRef, setNavOpen, shouldAnimate } = useNav();
  const pathname = usePathname();
  const role = typeof user?.role === "string" ? user.role : undefined;
  const sections = visibleSections(NAV_SECTIONS, role);
  const navClassName = [
    "nav",
    navOpen && "nav--nav-open",
    shouldAnimate && "nav--nav-animate",
    hydrated && "nav--nav-hydrated",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <aside className={navClassName} inert={!navOpen ? true : undefined}>
      <div className="nav__scroll" ref={navRef}>
        <nav className="nav__wrap pse-nav" aria-label="Secoes do painel">
          <Link
            href="/admin"
            className={`pse-nav__link pse-nav__home${
              pathname === "/admin" ? " pse-nav__link--active" : ""
            }`}
          >
            <span className="pse-nav__icon">
              <NavIcon name="painel" />
            </span>
            <span className="pse-nav__label">Painel</span>
          </Link>

          {sections.map((section) => (
            <div className="pse-nav__section" key={section.label}>
              <p className="pse-nav__heading">
                <span className="pse-nav__heading-icon">
                  <NavIcon name={section.icon} />
                </span>
                {section.label}
              </p>
              <ul className="pse-nav__list">
                {section.items.map((item) => {
                  const active = pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`pse-nav__link${
                          active ? " pse-nav__link--active" : ""
                        }`}
                        title={item.hint}
                      >
                        <span className="pse-nav__icon">
                          <NavIcon name={item.icon} />
                        </span>
                        <span className="pse-nav__label">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <a
            className="pse-nav__link pse-nav__site"
            href="/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="pse-nav__icon">
              <NavIcon name="sair" />
            </span>
            <span className="pse-nav__label">Ver o site</span>
          </a>
        </nav>

        <div className="nav__controls pse-nav__controls">
          <Logout />
        </div>
      </div>

      <div className="nav__header">
        <div className="nav__header-content">
          <button
            className="nav__mobile-close"
            onClick={() => setNavOpen(false)}
            tabIndex={!navOpen ? -1 : undefined}
            type="button"
          >
            <Hamburger isActive />
          </button>
        </div>
      </div>
    </aside>
  );
}
