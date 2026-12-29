/**
 * reveal.js — scroll-triggered reveal animations
 * --------------------------------------------------------------------------
 * Elements with the `.reveal` class start hidden (only when JavaScript is
 * available — see `.js .reveal` in assets/css/sections/showcase.css) and
 * receive `.is-visible` the first time they enter the viewport.
 *
 * Accessibility:
 *   • If IntersectionObserver is unavailable, or the visitor prefers reduced
 *     motion, every reveal element is shown immediately with no animation.
 *   • Each element is unobserved after revealing so it animates only once.
 *
 * Reuse:
 *   Add class="reveal" to any block you want to fade/slide in on scroll.
 */
(() => {
  "use strict";

  const REVEAL_SELECTOR = ".reveal";
  const VISIBLE_CLASS = "is-visible";

  /** Show every reveal element immediately (fallback path). */
  const revealAll = (elements) => {
    elements.forEach((element) => element.classList.add(VISIBLE_CLASS));
  };

  const initReveal = () => {
    const elements = Array.from(document.querySelectorAll(REVEAL_SELECTOR));
    if (!elements.length) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!("IntersectionObserver" in window) || reducedMotion.matches) {
      revealAll(elements);
      return;
    }

    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add(VISIBLE_CLASS);
          instance.unobserve(entry.target);
        });
      },
      {
        // Trigger once ~15% of the element is visible, slightly before it
        // reaches the very bottom edge of the viewport.
        threshold: 0.15,
        rootMargin: "0px 0px -6% 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));
  };

  initReveal();
})();
