/**
 * carousel.js — "Selected Stories" coverflow carousel
 * --------------------------------------------------------------------------
 * Behaviour:
 *   • Looping 3D coverflow: slides get data-offset="-2…2"; offset 0 is active.
 *   • Autoplay with a segmented progress indicator, pausable by the visitor.
 *   • Controls: prev / next buttons, clickable progress segments, keyboard
 *     arrows, clicking a side card, and pointer drag / touch swipe.
 *   • Autoplay pauses on hover (mouse), keyboard focus (focus-visible),
 *     while dragging, while off-screen, or when the browser tab is hidden.
 *   • Fully disabled for visitors who prefer reduced motion.
 *
 * Configuration (data attributes on the [data-carousel] wrapper):
 *   data-autoplay="5600"   → milliseconds between automatic slide changes
 *                            (omit or use 0 to disable autoplay)
 *
 * Required markup hooks (see index.html):
 *   [data-carousel]          root wrapper that contains all hooks below
 *   [data-carousel-track]    stage whose --drag-x custom property is updated
 *   [data-carousel-slide]    slide elements (data-title optional, used for SR)
 *   [data-carousel-dot]      progress segment buttons
 *   [data-carousel-prev]     previous button
 *   [data-carousel-next]     next button
 *   [data-carousel-pause]    pause/play toggle button
 *   [data-carousel-current]  two-digit current-slide label
 *   [data-carousel-live]     visually hidden aria-live status element
 *
 * State classes toggled on elements:
 *   .showcase.is-playing / .no-autoplay    playback state for styling
 *   .carousel.is-dragging                  drag in progress (disables transitions)
 *   .carousel-slide.is-active              current slide
 *   .carousel-slide[data-offset="…"]       spatial position in the coverflow
 *   .progress-dot.is-active                current progress segment
 *   .carousel-pause.is-paused              shows the "play" icon
 *
 * No dependencies. Classic IIFE so the page also works when opened directly
 * from the file system (ES modules would require an HTTP server).
 */
(() => {
  "use strict";

  /* ---------- DOM hooks ---------- */
  const root = document.querySelector("[data-carousel]");
  if (!root) return;

  const showcase = root.closest(".showcase") || root;
  const stage = root.querySelector(".carousel");
  const track = root.querySelector("[data-carousel-track]");
  const slides = Array.from(root.querySelectorAll("[data-carousel-slide]"));
  const dots = Array.from(root.querySelectorAll("[data-carousel-dot]"));
  const prevButton = root.querySelector("[data-carousel-prev]");
  const nextButton = root.querySelector("[data-carousel-next]");
  const pauseButton = root.querySelector("[data-carousel-pause]");
  const countCurrent = root.querySelector("[data-carousel-current]");
  const liveRegion = document.querySelector("[data-carousel-live]");

  const total = slides.length;
  if (!total || !track || !stage) return;

  /* ---------- Configuration ---------- */
  // Omitted → 5600 ms. "0" (or a negative number) disables autoplay.
  const configuredAutoplay = Number.parseInt(root.dataset.autoplay, 10);
  const autoplayMs = Number.isFinite(configuredAutoplay) ? Math.max(configuredAutoplay, 0) : 5600;

  const DRAG_START_PX = 8; // movement required before a press becomes a drag
  const SWIPE_RATIO = 0.08; // fraction of stage width needed to change slide
  const SWIPE_VELOCITY = 0.45; // px/ms flick threshold
  const CLICK_SUPPRESS_MS = 80; // ignore the click that follows a drag release
  const DRAG_LIMIT_VW = 0.2; // max rubber-band travel as a fraction of viewport
  const DRAG_LIMIT_MAX_PX = 240;

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const pad = (value) => String(value).padStart(2, "0");
  /** True when no automatic advance should happen (user setting or OS). */
  const isAutoplayDisabled = () => autoplayMs <= 0 || reducedMotionQuery.matches;

  /* ---------- State ---------- */
  let current = 0; // index of the active slide
  let elapsed = 0; // ms accumulated toward the next autoplay advance
  let rafId = null; // requestAnimationFrame id for the autoplay loop
  let lastTimestamp = 0; // timestamp of the previous animation frame
  let userPaused = false; // explicit pause via the toggle button
  let hovering = false; // mouse pointer is over the showcase
  let focused = false; // keyboard focus (focus-visible) is inside showcase
  let dragging = false; // pointer drag is active
  let inView = true; // carousel is intersecting the viewport
  let suppressClick = false; // swallow the click generated after a drag
  let dragState = null; // active pointer gesture details

  /* ---------- Rendering ---------- */

  /**
   * Update the segmented progress bars.
   * Only the active segment is filled; amount is 0…1. When autoplay is
   * disabled, the active segment is shown as fully filled instead.
   */
  const setProgress = (value) => {
    const progress = clamp(value, 0, 1);
    const staticFill = isAutoplayDisabled();

    dots.forEach((dot, index) => {
      const fill = dot.querySelector(".progress-fill");
      if (!fill) return;

      const amount = index === current ? (staticFill ? 1 : progress) : 0;
      fill.style.transform = `scaleX(${amount})`;
    });
  };

  /**
   * Assign every slide a relative offset from the current slide.
   * Offsets wrap around: e.g. with 5 slides and current = 0, offsets are
   * 0, 1, 2, -2, -1. CSS maps these offsets to the 3D coverflow layout.
   *
   * Only offsets -2…2 exist in the stylesheet. With more than 5 slides,
   * extra distant slides are parked on the hidden ±2 buffer slot so they
   * stay invisible until they rotate into view next to the active card.
   */
  const render = (animate = true) => {
    slides.forEach((slide, index) => {
      let offset = (index - current + total) % total;
      if (offset > total / 2) offset -= total;

      const visualOffset = clamp(offset, -2, 2);
      slide.dataset.offset = String(visualOffset);
      slide.classList.toggle("is-active", offset === 0);
      slide.setAttribute("aria-hidden", offset === 0 ? "false" : "true");
    });

    dots.forEach((dot, index) => {
      const isActive = index === current;
      dot.classList.toggle("is-active", isActive);
      if (isActive) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });

    // Animate the big "01 / 05" counter when it changes.
    if (countCurrent) {
      const nextLabel = pad(current + 1);
      const changed = countCurrent.textContent !== nextLabel;
      countCurrent.textContent = nextLabel;

      if (changed && animate && !reducedMotionQuery.matches && countCurrent.animate) {
        countCurrent.animate(
          [
            { opacity: 0, transform: "translateY(42%)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 520, easing: "cubic-bezier(0.22, 0.75, 0.22, 1)" }
        );
      }
    }

    // Announce the active story to assistive technology.
    if (liveRegion) {
      const title = slides[current].dataset.title || "";
      liveRegion.textContent = `Story ${current + 1} of ${total}${title ? `: ${title}` : ""}`;
    }
  };

  /**
   * Move to any slide index (wraps in both directions) and reset autoplay
   * progress. `animate` is false on first paint to skip counter motion.
   */
  const goTo = (index, animate = true) => {
    const next = ((index % total) + total) % total;
    current = next;
    elapsed = 0;
    render(animate);
    setProgress(0);
  };

  const next = () => goTo(current + 1);
  const previous = () => goTo(current - 1);

  /* ---------- Autoplay engine ----------
     requestAnimationFrame accumulates real timestamps into `elapsed`, so
     the progress bar and the slide change stay perfectly in sync and both
     freeze/resume together whenever playback is paused. */

  const shouldPlay = () =>
    autoplayMs > 0 &&
    !reducedMotionQuery.matches &&
    !userPaused &&
    !hovering &&
    !focused &&
    !dragging &&
    inView &&
    !document.hidden;

  /** Single animation-frame step: advance progress or the slide. */
  const tick = (timestamp) => {
    rafId = null;
    if (!shouldPlay()) {
      lastTimestamp = 0;
      return;
    }

    if (!lastTimestamp) lastTimestamp = timestamp;
    elapsed += Math.max(timestamp - lastTimestamp, 0);
    lastTimestamp = timestamp;

    if (elapsed >= autoplayMs) {
      goTo(current + 1);
    } else {
      setProgress(elapsed / autoplayMs);
    }

    rafId = window.requestAnimationFrame(tick);
  };

  /** Start or stop the autoplay loop based on the current pause conditions. */
  const updatePlayback = () => {
    const canPlay = shouldPlay();

    if (canPlay) {
      if (rafId === null) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    } else if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
      lastTimestamp = 0;
    }

    showcase.classList.toggle("is-playing", canPlay);
  };

  /* ---------- Buttons, dots & keyboard ---------- */

  prevButton?.addEventListener("click", () => {
    previous();
    updatePlayback();
  });

  nextButton?.addEventListener("click", () => {
    next();
    updatePlayback();
  });

  pauseButton?.addEventListener("click", () => {
    userPaused = !userPaused;
    pauseButton.classList.toggle("is-paused", userPaused);
    pauseButton.setAttribute("aria-label", userPaused ? "Play slideshow" : "Pause slideshow");
    updatePlayback();
  });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      if (index === current) {
        // Clicking the active segment restarts its progress from zero.
        elapsed = 0;
        setProgress(0);
      } else {
        goTo(index);
      }
      updatePlayback();
    });
  });

  showcase.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      previous();
      updatePlayback();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
      updatePlayback();
    }
  });

  /* ---------- Pause conditions ---------- */

  // Hover pause only applies to real mouse pointers; touch taps should not
  // leave the carousel permanently paused.
  showcase.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovering = true;
    updatePlayback();
  });

  showcase.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    hovering = false;
    updatePlayback();
  });

  // Pause for keyboard users only (:focus-visible), not for a button that
  // merely retains focus after a mouse click.
  showcase.addEventListener("focusin", (event) => {
    let keyboardFocus = false;
    try {
      keyboardFocus = Boolean(event.target.matches?.(":focus-visible"));
    } catch {
      /* Older browsers without :focus-visible — keep the default. */
    }
    if (keyboardFocus) focused = true;
    updatePlayback();
  });

  showcase.addEventListener("focusout", (event) => {
    if (event.relatedTarget && showcase.contains(event.relatedTarget)) return;
    focused = false;
    updatePlayback();
  });

  document.addEventListener("visibilitychange", updatePlayback);

  // Pause while the carousel is scrolled out of view.
  if ("IntersectionObserver" in window) {
    const viewObserver = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        updatePlayback();
      },
      { threshold: 0.25 }
    );
    viewObserver.observe(stage);
  }

  /* ---------- Pointer drag / touch swipe ---------- */

  /**
   * Finish a drag gesture. If `navigate` is true and the gesture passed the
   * distance or velocity threshold, advance to the neighbouring slide.
   */
  const resetDrag = (navigate) => {
    if (!dragState) return;

    const { active, startX, startTime, lastX, pointerId } = dragState;
    const dx = lastX - startX;
    const velocity = Math.abs(dx) / Math.max(performance.now() - startTime, 1);

    dragState = null;
    dragging = false;
    stage.classList.remove("is-dragging");
    track.style.setProperty("--drag-x", "0px");

    try {
      if (active && stage.hasPointerCapture?.(pointerId)) {
        stage.releasePointerCapture(pointerId);
      }
    } catch {
      /* Pointer capture may already be released — safe to ignore. */
    }

    if (active) {
      suppressClick = true;
      window.setTimeout(() => {
        suppressClick = false;
      }, CLICK_SUPPRESS_MS);

      if (navigate) {
        const threshold = Math.min(track.clientWidth * SWIPE_RATIO, 64);
        if (Math.abs(dx) > threshold || velocity > SWIPE_VELOCITY) {
          if (dx < 0) next();
          else previous();
        }
      }
    }

    updatePlayback();
  };

  stage.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.target.closest("button, a")) return;

    dragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      startTime: performance.now(),
      active: false,
    };
  });

  stage.addEventListener("pointermove", (event) => {
    if (!dragState || event.pointerId !== dragState.pointerId) return;

    const dx = event.clientX - dragState.startX;
    const dy = event.clientY - dragState.startY;

    // Wait for clear horizontal intent before hijacking the gesture, so
    // vertical page scrolling still works on touch devices.
    if (!dragState.active) {
      if (Math.abs(dx) < DRAG_START_PX || Math.abs(dx) <= Math.abs(dy)) return;
      dragState.active = true;
      dragging = true;
      stage.classList.add("is-dragging");
      try {
        stage.setPointerCapture(event.pointerId);
      } catch {
        /* Pointer capture is a progressive enhancement. */
      }
      updatePlayback();
    }

    dragState.lastX = event.clientX;

    // Rubber-band the whole stage a little in the drag direction.
    const limit = Math.min(window.innerWidth * DRAG_LIMIT_VW, DRAG_LIMIT_MAX_PX);
    const pull = Math.tanh(dx / limit) * limit;
    track.style.setProperty("--drag-x", `${pull}px`);
  });

  stage.addEventListener("pointerup", (event) => {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    dragState.lastX = event.clientX;
    resetDrag(true);
  });

  stage.addEventListener("pointercancel", (event) => {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    resetDrag(false);
  });

  // Clicking a visible side card brings it to the centre.
  slides.forEach((slide, index) => {
    slide.addEventListener("click", () => {
      if (suppressClick) return;
      if (index !== current) {
        goTo(index);
        updatePlayback();
      }
    });
  });

  /* ---------- Reduced-motion preference changes at runtime ---------- */

  const handleMotionPreference = () => {
    showcase.classList.toggle("no-autoplay", isAutoplayDisabled());
    render(false);
    setProgress(isAutoplayDisabled() ? 1 : 0);
    updatePlayback();
  };

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", handleMotionPreference);
  }

  /* ---------- Initial paint ---------- */
  showcase.classList.toggle("no-autoplay", isAutoplayDisabled());
  render(false);
  setProgress(0);
  updatePlayback();
})();
