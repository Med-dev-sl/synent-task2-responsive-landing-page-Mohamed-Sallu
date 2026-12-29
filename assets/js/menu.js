/**
 * menu.js — mobile hamburger navigation drawer
 * --------------------------------------------------------------------------
 * Turns the mobile header button into an accessible slide-in menu:
 *   • toggles `body.menu-open`, `aria-expanded` and the button's label
 *   • moves focus to the first link when opening, and restores it to the
 *     toggle when closing with Escape or the scrim
 *   • closes on Escape, scrim click, any drawer link click, or when the
 *     viewport grows past the 760px desktop breakpoint
 *   • keeps Tab focus cycling between the drawer links and the toggle
 *   • marks the page behind the drawer (`main`, `footer`, brand logo) as
 *     `inert`, so keyboard and screen-reader users cannot reach it
 *
 * Markup hooks (see index.html):
 *   [data-menu-toggle]   hamburger button with aria-controls + aria-expanded
 *   #site-menu           the nav referenced by aria-controls
 *   [data-menu-close]    scrim behind the open drawer (click to close)
 *
 * No dependencies. Classic IIFE so the page also works via file://.
 */
(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  const toggle = document.querySelector("[data-menu-toggle]");
  if (!header || !toggle) return;

  const navId = toggle.getAttribute("aria-controls");
  const nav = navId ? document.getElementById(navId) : null;
  if (!nav) return;

  const scrim = header.querySelector("[data-menu-close]");
  const links = Array.from(nav.querySelectorAll("a[href]"));
  // Elements outside the drawer that must be unreachable while it is open.
  const background = [
    document.querySelector("main"),
    document.querySelector("footer"),
    header.querySelector(".brand-logo"),
  ].filter(Boolean);
  const desktopQuery = window.matchMedia("(min-width: 761px)");
  const OPEN_CLASS = "menu-open";
  let isOpen = false;

  /** Sync ARIA state with the visual open/closed state. */
  const setExpanded = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  /** Make the rest of the page unreachable while the drawer is open. */
  const setBackgroundInert = (inert) => {
    background.forEach((element) => {
      if (inert) element.setAttribute("inert", "");
      else element.removeAttribute("inert");
    });
  };

  const openMenu = () => {
    if (isOpen) return;
    isOpen = true;
    document.body.classList.add(OPEN_CLASS);
    setExpanded(true);
    setBackgroundInert(true);

    // Visibility flips to `visible` with the class, so the link is focusable.
    const firstLink = links[0];
    if (firstLink) firstLink.focus({ preventScroll: true });
  };

  const closeMenu = ({ restoreFocus = false } = {}) => {
    if (!isOpen) return;
    isOpen = false;
    document.body.classList.remove(OPEN_CLASS);
    setExpanded(false);
    setBackgroundInert(false);
    if (restoreFocus) toggle.focus({ preventScroll: true });
  };

  toggle.addEventListener("click", () => {
    if (isOpen) closeMenu({ restoreFocus: true });
    else openMenu();
  });

  // Clicking the blurred page behind the drawer dismisses it.
  if (scrim) {
    scrim.addEventListener("click", () => closeMenu({ restoreFocus: true }));
  }

  // Following a section anchor closes the drawer so the target is visible.
  // No preventDefault: the browser still performs the hash scroll.
  links.forEach((link) => {
    link.addEventListener("click", () => {
      if (isOpen) closeMenu();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (!isOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu({ restoreFocus: true });
      return;
    }

    if (event.key !== "Tab") return;

    // DOM order inside the header is: drawer links, then the toggle.
    const firstItem = links[0] || toggle;
    const lastItem = toggle;

    if (event.shiftKey && document.activeElement === firstItem) {
      event.preventDefault();
      lastItem.focus();
    } else if (!event.shiftKey && document.activeElement === lastItem) {
      event.preventDefault();
      firstItem.focus();
    } else if (!nav.contains(document.activeElement) && document.activeElement !== toggle) {
      event.preventDefault();
      firstItem.focus();
    }
  });

  // Rotating a tablet or resizing to desktop should never leave the page
  // scroll-locked behind an invisible drawer.
  const handleBreakpointChange = (event) => {
    if (event.matches) closeMenu();
  };

  if (typeof desktopQuery.addEventListener === "function") {
    desktopQuery.addEventListener("change", handleBreakpointChange);
  } else if (typeof desktopQuery.addListener === "function") {
    // Safari < 14 fallback
    desktopQuery.addListener(handleBreakpointChange);
  }
})();
