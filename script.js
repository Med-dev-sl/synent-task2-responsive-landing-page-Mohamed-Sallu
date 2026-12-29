(() => {
  "use strict";

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  /* ---------- Scroll reveals ---------- */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window && !reducedMotionQuery.matches) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Stories carousel ---------- */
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

  const AUTOPLAY_MS = 5600;
  const DRAG_START = 8;
  const SWIPE_RATIO = 0.08;

  let current = 0;
  let elapsed = 0;
  let rafId = null;
  let lastTimestamp = 0;
  let userPaused = false;
  let hovering = false;
  let focused = false;
  let dragging = false;
  let inView = true;
  let suppressClick = false;
  let dragState = null;

  const pad = (value) => String(value).padStart(2, "0");

  const setProgress = (value) => {
    const progress = clamp(value, 0, 1);
    dots.forEach((dot, index) => {
      const fill = dot.querySelector(".progress-fill");
      if (!fill) return;
      const amount = index === current ? (reducedMotionQuery.matches ? 1 : progress) : 0;
      fill.style.transform = `scaleX(${amount})`;
    });
  };

  const shouldPlay = () =>
    !reducedMotionQuery.matches &&
    !userPaused &&
    !hovering &&
    !focused &&
    !dragging &&
    inView &&
    !document.hidden;

  const render = (animate = true) => {
    slides.forEach((slide, index) => {
      let offset = (index - current + total) % total;
      if (offset > total / 2) offset -= total;

      slide.dataset.offset = String(offset);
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

    if (liveRegion) {
      const title = slides[current].dataset.title || "";
      liveRegion.textContent = `Story ${current + 1} of ${total}${title ? `: ${title}` : ""}`;
    }
  };

  const goTo = (index, animate = true) => {
    const next = ((index % total) + total) % total;
    current = next;
    elapsed = 0;
    render(animate);
    setProgress(0);
  };

  const next = () => goTo(current + 1);
  const previous = () => goTo(current - 1);

  const tick = (timestamp) => {
    rafId = null;
    if (!shouldPlay()) {
      lastTimestamp = 0;
      return;
    }

    if (!lastTimestamp) lastTimestamp = timestamp;
    elapsed += Math.max(timestamp - lastTimestamp, 0);
    lastTimestamp = timestamp;

    if (elapsed >= AUTOPLAY_MS) {
      goTo(current + 1);
    } else {
      setProgress(elapsed / AUTOPLAY_MS);
    }

    rafId = window.requestAnimationFrame(tick);
  };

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

  /* Controls */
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
        elapsed = 0;
        setProgress(0);
      } else {
        goTo(index);
      }
      updatePlayback();
    });
  });

  /* Keyboard */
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

  /* Pause while hovering, focused, or off-screen */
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

  showcase.addEventListener("focusin", (event) => {
    let keyboardFocus = false;
    try {
      keyboardFocus = Boolean(event.target.matches?.(":focus-visible"));
    } catch {
      keyboardFocus = false;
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

  /* Drag & swipe */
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
      /* noop */
    }

    if (active) {
      suppressClick = true;
      window.setTimeout(() => {
        suppressClick = false;
      }, 80);

      if (navigate) {
        const threshold = Math.min(track.clientWidth * SWIPE_RATIO, 64);
        if (Math.abs(dx) > threshold || velocity > 0.45) {
          if (dx < 0) next();
          else previous();
        } else if (Math.abs(dx) > DRAG_START) {
          suppressClick = true;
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

    if (!dragState.active) {
      if (Math.abs(dx) < DRAG_START || Math.abs(dx) <= Math.abs(dy)) return;
      dragState.active = true;
      dragging = true;
      stage.classList.add("is-dragging");
      try {
        stage.setPointerCapture(event.pointerId);
      } catch {
        /* noop */
      }
      updatePlayback();
    }

    dragState.lastX = event.clientX;
    const limit = Math.min(window.innerWidth * 0.2, 240);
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

  /* Click a side card to bring it forward */
  slides.forEach((slide, index) => {
    slide.addEventListener("click", () => {
      if (suppressClick) return;
      if (index !== current) {
        goTo(index);
        updatePlayback();
      }
    });
  });

  /* Reduced motion preference changes */
  const handleMotionPreference = () => {
    showcase.classList.toggle("no-autoplay", reducedMotionQuery.matches);
    render(false);
    setProgress(reducedMotionQuery.matches ? 1 : 0);
    updatePlayback();
  };

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", handleMotionPreference);
  }

  /* Initial state */
  showcase.classList.toggle("no-autoplay", reducedMotionQuery.matches);
  render(false);
  setProgress(0);
  updatePlayback();
})();
