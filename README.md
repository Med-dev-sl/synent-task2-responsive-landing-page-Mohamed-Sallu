# A.J Captures — Responsive Landing Page

A warm, editorial single-page website for a photography studio. It pairs a
cinematic gradient hero with a 3D coverflow portfolio carousel, service
overview, and direct contact options. Built with hand-written HTML, CSS, and
vanilla JavaScript — no build step, framework, or package manager required.

![Full-page preview of the A.J Captures landing page](docs/preview.jpg)

---

## Table of contents

1. [About the project](#about-the-project)
2. [Features](#features)
3. [Tech stack](#tech-stack)
4. [Project structure](#project-structure)
5. [Getting started](#getting-started)
6. [Page anatomy](#page-anatomy)
7. [Customization guide](#customization-guide)
   - [Brand tokens & typography](#brand-tokens--typography)
   - [Editing text and contact links](#editing-text-and-contact-links)
   - [Images](#images)
   - [The "Selected Stories" carousel](#the-selected-stories-carousel)
   - [Scroll reveal animations](#scroll-reveal-animations)
   - [Responsive breakpoints](#responsive-breakpoints)
8. [JavaScript behavior](#javascript-behavior)
9. [Accessibility](#accessibility)
10. [Performance notes](#performance-notes)
11. [Reusing this project](#reusing-this-project)
12. [Browser support](#browser-support)

---

## About the project

This is the landing page for **A.J Captures**, a photography brand focused on
weddings, portraits, celebrations, and families. The design goal is an
editorial, analog-warm feel:

- Deep espresso and chestnut browns blend into full-bleed photography.
- Playfair Display headings pair with calm DM Sans body copy.
- A muted gold accent (`#c3a77a`) is used sparingly for rules, icons, italics,
  and focus outlines.
- Motion is slow, soft, and always optional (full `prefers-reduced-motion`
  support).

The page is a static site. You can open `index.html` directly in a browser or
serve the folder from any static host (GitHub Pages, Netlify, Vercel, S3, …).

---

## Features

- **Gradient hero** — a layered brown gradient panel on the left that feathers
  into the hero photo through a CSS mask, with a slow ambient glow and film
  grain. On small screens the gradient moves behind the copy at the bottom.
- **3D coverflow carousel** — five stories with perspective tilt, depth
  layering, staggered side cards, active-card Ken Burns motion, and animated
  captions.
- **Complete carousel controls** — autoplay with segmented progress bar,
  pause/play toggle, previous/next buttons, clickable progress segments,
  clickable side cards, keyboard arrows, and pointer drag / touch swipe.
- **Smart autoplay pausing** — pauses on mouse hover, keyboard focus, while
  dragging, when scrolled out of view, or when the browser tab is hidden.
- **Scroll reveal animations** — showcase heading and carousel animate in via
  `IntersectionObserver`; content remains visible if JavaScript is unavailable.
- **Responsive layout** — tested from 320 px phones to 1440 px+ desktops using
  fluid `clamp()` sizing and three breakpoints.
- **Accessible markup** — semantic landmarks, labelled carousel controls, an
  `aria-live` slide announcement, visible keyboard focus rings, reduced-motion
  handling, and a visible pause control for auto-moving content.
- **Zero dependencies** — no framework, no build tooling, no npm install.

---

## Tech stack

| Layer | What is used |
| --- | --- |
| Markup | HTML5, semantic landmarks (`header`, `main`, `section`, `article`, `footer`) |
| Styling | Modern CSS: custom properties, Grid, Flexbox, `clamp()`, `aspect-ratio`, 3D transforms, `mask-image`, `backdrop-filter` |
| Behaviour | Vanilla JavaScript (classic IIFEs, no modules/bundler): `IntersectionObserver`, `requestAnimationFrame`, Pointer Events, Web Animations API for the counter |
| Fonts | Google Fonts: Playfair Display + DM Sans (loaded in `index.html`) |
| Tooling | None required. Optional: any static server (`python3 -m http.server`, VS Code Live Server, etc.) |

---

## Project structure

```text
Responsive_Landing_Page/
├── index.html                     # Single page: markup, comments, script tags
├── README.md                      # This guide
├── .gitignore                     # OS / editor junk
├── docs/
│   └── preview.jpg                # Compressed full-page preview used above
└── assets/
    ├── css/
    │   ├── main.css               # Entry point — imports every stylesheet below
    │   ├── base/
    │   │   └── base.css           # Design tokens, reset, shared utilities, reduced-motion base
    │   ├── layout/
    │   │   ├── header.css         # Site header + brand mark
    │   │   └── footer.css         # Site footer
    │   ├── sections/
    │   │   ├── hero.css           # Hero gradient, mask, glow, grain, entrance motion
    │   │   ├── intro.css          # Centered intro statement
    │   │   ├── showcase.css       # Carousel: 3D coverflow, controls, progress, reveals
    │   │   ├── services.css       # Four service cards
    │   │   └── contact.css        # Dark contact call-to-action band
    │   └── responsive.css         # Breakpoint overrides (980 / 760 / 440 px)
    ├── js/
    │   ├── reveal.js              # Scroll-reveal observer for `.reveal` elements
    │   └── carousel.js            # Coverflow carousel: autoplay, controls, drag, keyboard
    └── images/
        ├── brand/logo.png         # Brand mark used in header & footer
        ├── hero/ajc16.jpg         # Hero photograph
        └── portfolio/             # Carousel photographs
            ├── ajc_0480.jpg
            ├── ajc_4039.jpg
            ├── IMG_5673.jpg
            ├── ajc_3866.jpg
            └── ajc_3980.jpg
```

### Why this structure?

- **One entry point per language.** `assets/css/main.css` imports modules in
  cascade order; `index.html` loads `reveal.js` then `carousel.js` with `defer`.
- **CSS grouped by responsibility.** Base tokens, layout chrome, sections, and
  responsive overrides each have an obvious home. `responsive.css` is imported
  last so breakpoint overrides always win the cascade.
- **JavaScript split by feature.** Reveal and carousel logic are independent
  IIFEs that share no globals, so either can be removed or reused alone.
- **No ES modules on purpose.** Classic deferred scripts work when the page is
  opened directly from disk (`file://`), where module imports would be blocked
  by browser CORS rules.

---

## Getting started

### Option 1 — open the file directly

Double-click `index.html` (or drag it into a browser). Everything works,
including the carousel, because no bundler or module loader is used. Fonts
come from Google Fonts when online; the page falls back to Georgia / Arial
offline.

### Option 2 — run a local static server (recommended while editing)

From the project root:

```bash
# Python 3 (pre-installed on macOS / Linux)
python3 -m http.server 8080

# or Node.js
npx serve .
```

Then visit <http://localhost:8080>.

### Deploying

Upload the repository as-is to any static host. There is nothing to build.
If you deploy to a subfolder (for example a GitHub Pages project site), all
asset paths in `index.html` and `assets/css/main.css` are relative, so it works
out of the box. Keep the `assets/` folder structure intact.

---

## Page anatomy

`index.html` is commented with section banners. Top to bottom:

| Section | Element / id | Stylesheet | Notes |
| --- | --- | --- | --- |
| Header | `.site-header` | `layout/header.css` | Logo links to `#`; nav links to `#portfolio`, `#services`, `#contact` |
| Hero | `section.hero#work` | `sections/hero.css` | Photo + gradient panel, headline, CTA to `#contact` |
| Intro | `section.intro.intro--compact` | `sections/intro.css` | `intro--compact` reduces bottom spacing before the showcase |
| Portfolio carousel | `section.showcase#portfolio` | `sections/showcase.css` | Root hook `[data-carousel]`; contains all slides and controls |
| Services | `section.services#services` | `sections/services.css` | Four `.service-card` articles in a grid |
| Contact | `section.contact#contact` | `sections/contact.css` | Email, WhatsApp, and phone actions |
| Footer | `footer.site-footer` | `layout/footer.css` | Logo, tagline, quick links, copyright |

The header and footer are not sticky; navigation anchors scroll smoothly thanks
to `scroll-behavior: smooth` in `base.css`.

---

## Customization guide

### Brand tokens & typography

Most global styling lives in `assets/css/base/base.css`:

```css
:root {
  --ink: #282520;       /* primary text */
  --muted: #77736b;     /* secondary text */
  --paper: #f7f5f0;     /* page background */
  --accent: #c3a77a;    /* gold accent */
  --serif: "Playfair Display", Georgia, serif;
  --sans: "DM Sans", Arial, sans-serif;
  --grain: url("data:image/svg+xml,..."); /* film grain texture */
}
```

- **Change colours** by editing these variables. Section-specific dark
  gradients (hero, showcase, contact) use literal colour stops in their own
  files — search for `background-image` / `background` in
  `assets/css/sections/hero.css` and `showcase.css` to re-tint them.
- **Change fonts** in two places: the Google Fonts `<link>` in `index.html`
  and the `--serif` / `--sans` tokens in `base.css`.
- **Change the hero gradient** in `.hero` and `.hero-shade` inside
  `assets/css/sections/hero.css`. The photo is masked into the gradient by
  `-webkit-mask-image` / `mask-image` on `.hero-image`; the mobile version in
  `responsive.css` (≤ 760 px) switches the mask to a vertical fade.

### Editing text and contact links

All copy is plain HTML in `index.html`. Contact details appear in two places:

- `section.contact` — Email (`mailto:`), WhatsApp (`https://wa.me/...`), and
  Call (`tel:`) buttons.
- `footer.site-footer` — quick links repeating the same destinations.

Replace all occurrences consistently. External links already include
`target="_blank" rel="noopener noreferrer"`; keep that pattern for new tabs.

### Images

| Location | Purpose | Display shape |
| --- | --- | --- |
| `assets/images/brand/logo.png` | Header & footer brand mark | Cropped in a 132×70 px frame (header) / 110×58 px (footer) |
| `assets/images/hero/ajc16.jpg` | Hero background | Covers the right 86% of the hero on desktop; full-width with a vertical mask on mobile |
| `assets/images/portfolio/*.jpg` | Carousel cards | 4:5 portrait cards (image itself is cropped with `object-fit: cover`) |

Tips when swapping images:

- Use a **4:5 portrait crop** for carousel images so the card crop is faithful.
- Put descriptive `alt` text on content images; the brand logos use `alt=""`
  because the link already has an `aria-label`.
- Carousel slides support a per-image focal point via an inline custom property:
  ```html
  <img src="assets/images/portfolio/photo.jpg" alt="…" style="--focus: 50% 30%" />
  ```
  `--focus` maps to `object-position`; use it to keep faces in frame.
- The bundled photographs are high-resolution originals (several MB each).
  For a production deploy, compress them to WebP/AVIF at roughly 800–1200 px
  wide for carousel cards and 1600–2000 px for the hero, and consider
  `srcset`/`sizes`. Carousel images already use `loading="lazy"`.

### The "Selected Stories" carousel

#### Markup hook reference

| Attribute | Element | Required | Purpose |
| --- | --- | --- | --- |
| `data-carousel` | wrapper (`.showcase-inner`) | yes | Root for the carousel script |
| `data-autoplay="5600"` | same wrapper | no | Milliseconds between advances. Omit for 5600 ms default; set `"0"` to disable autoplay (hides the pause button, fills the progress segment) |
| `data-carousel-track` | `.carousel-track` | yes | 3D stage; receives the `--drag-x` drag offset |
| `data-carousel-slide` | each `.carousel-slide` article | yes | One slide; add `data-title` for screen-reader announcements |
| `data-carousel-prev` / `data-carousel-next` | buttons | recommended | Previous / next controls |
| `data-carousel-pause` | button | recommended | Pause/play toggle for autoplay |
| `data-carousel-dot` | buttons | recommended | One per slide; each must contain `<span class="progress-fill"></span>` |
| `data-carousel-current` | span | recommended | Two-digit current slide counter |
| `data-carousel-live` | `.sr-only` element | recommended | `aria-live="polite"` status text |

#### How the layout works

JavaScript gives every slide a `data-offset` between `-2` and `2` relative to
the active slide, and `showcase.css` maps each offset to custom properties
(`--x`, `--y`, `--scale`, `--ry`, `--alpha`, `--dim`, `--blur`):

| Offset | Meaning | Visual |
| --- | --- | --- |
| `0` | Active slide | Centre, full scale, full colour, Ken Burns zoom, caption visible |
| `±1` | Neighbours | Shifted sideways, slightly smaller, tilted in 3D, dimmed & clickable |
| `±2` | Off-stage buffer | Invisible (`--alpha: 0`); absorbs the wrap-around so no card flies across the stage |

The slide order inside `[data-carousel-track]` defines the sequence; the first
slide is active on load. Slides wrap in both directions.

#### Autoplay behaviour

- Autoplay uses `requestAnimationFrame` and real timestamps so the progress bar
  and slide change stay in sync.
- Playback pauses when any of these is true: the visitor pressed pause, the
  mouse hovers the showcase, keyboard focus (`:focus-visible`) is inside the
  showcase, a drag is in progress, the carousel is scrolled out of view
  (`IntersectionObserver`), or the tab is hidden.
- Touch interaction does **not** leave the carousel paused.
- With `prefers-reduced-motion: reduce`, autoplay never starts and the pause
  button is hidden (`.showcase.no-autoplay`).
- To change the speed, edit `data-autoplay` on the `[data-carousel]` wrapper in
  `index.html`. No JS change is needed.

#### Adding a new story

1. Add an `<article>` inside `[data-carousel-track]` (copy an existing one) and
   update:
   - `data-title` (used for the live region),
   - `aria-label="6 of 6"` (and bump the others),
   - the image `src`, `alt`, and optional `style="--focus: 50% 30%"`,
   - `.slide-index`, `.slide-tag`, and the `<h3>` caption text.
   Initial `data-offset` values in HTML are replaced on load, so they only
   matter for the no-JavaScript static view — keep the existing pattern
   (`0, 1, 2, -2, -1`) for the first five and use `2`/`-2` for any extras.
2. Add a matching `.progress-dot` button inside `.carousel-progress` with
   `data-carousel-dot`, an `aria-label`, and `<span class="progress-fill"></span>`.
3. Update the static total in `.count-total` (e.g. `05` → `06`) and double-check
   the `aria-label` counts. The script derives the total from the number of
   slide elements, so dots and slides should always have the same length.
4. No CSS changes are needed — the script parks any slide beyond the immediate
   neighbours on the hidden `±2` buffer, so the carousel supports more than five
   slides with the existing styles.

To remove a story, reverse those steps and keep slides/dots in sync.

#### Motion tuning

- Card movement easing/duration: `transition` on `.carousel-slide` in
  `assets/css/sections/showcase.css` (currently `950ms cubic-bezier(0.22, 0.75, 0.22, 1)`).
- Card size and spacing: `--slide-w` on `.carousel-track`, plus `--x`, `--y`,
  `--scale`, `--ry` per offset.
- Ken Burns zoom/pan: `@keyframes kenburns-a` / `kenburns-b` and the animation
  on `.carousel-slide[data-offset="0"] .slide-frame img` (7.6 s).
- Progress fill: width/duration is driven by JS (same duration as autoplay).
- Drag response: `DRAG_START_PX`, `SWIPE_RATIO`, `SWIPE_VELOCITY`,
  `DRAG_LIMIT_VW`, `DRAG_LIMIT_MAX_PX` constants at the top of
  `assets/js/carousel.js`.

### Scroll reveal animations

Add `class="reveal"` to any element you want to fade/slide in on first scroll
into view. `assets/js/reveal.js` observes all `.reveal` elements and adds
`.is-visible`; the CSS lives near the bottom of
`assets/css/sections/showcase.css` under "Scroll reveal". Initial hidden state
is scoped to `.js .reveal`, so visitors without JavaScript still see content.
If `IntersectionObserver` is missing or reduced motion is requested, elements
are shown immediately.

### Responsive breakpoints

All overrides live in `assets/css/responsive.css`:

| Breakpoint | What changes |
| --- | --- |
| `≤ 980px` | Showcase header stacks (title above controls); carousel card size and side-card spread tighten |
| `≤ 760px` | Mobile header (first nav link hidden); hero photo goes full-width with bottom gradient and caption hidden; intro padding tightens; showcase cards shrink, hint text hidden; services grid becomes 2 columns; footer wraps |
| `≤ 440px` | Buttons and carousel controls shrink; hero type/spacing tighten; slide caption type reduces; service cards compact |

Card sizing itself is fluid via `clamp()` and `min()` inside each media query,
so intermediate widths scale smoothly.

---

## JavaScript behavior

Both scripts are self-contained IIFEs loaded with `defer`, in this order:

1. **`assets/js/reveal.js`** — sets up the `IntersectionObserver` for
   `.reveal` elements. No configuration.
2. **`assets/js/carousel.js`** — initialises the first `[data-carousel]` on the
   page. Key internal pieces:
   - `render()` — computes relative slide offsets, updates `data-offset`,
     `aria-hidden`, `.is-active`, dots, counter animation, and the live region.
   - `goTo()` / `next()` / `previous()` — navigation with wrap-around.
   - `setProgress()` / `tick()` / `updatePlayback()` — synced autoplay loop and
     progress bar with pause/resume.
   - Pointer handlers — drag threshold, rubber-band movement, velocity/distance
     swipe detection, and click suppression after a drag.
   - Reduced-motion listener — reacts if the OS preference changes at runtime.

Runtime state classes:

| Class | Applied to | Meaning |
| --- | --- | --- |
| `.is-playing` | `.showcase` | Autoplay is currently running |
| `.no-autoplay` | `.showcase` | Autoplay disabled (reduced motion or `data-autoplay="0"`) |
| `.is-dragging` | `.carousel` | A pointer drag is active; transitions are disabled |
| `.is-active` | `.carousel-slide`, `.progress-dot` | Current slide / progress segment |
| `.is-paused` | `.carousel-pause` | Button shows the play icon and label is "Play slideshow" |
| `.is-visible` | any `.reveal` | Element has entered the viewport |

Inline custom properties set by JS: `--drag-x` on `.carousel-track` and
`transform: scaleX(…)` on `.progress-fill`.

---

## Accessibility

- **Landmarks & headings** — `header`, `nav[aria-label]`, `main`, labelled
  sections, `footer`; one `h1` in the hero and sequential `h2` → `h3`.
- **Carousel semantics** — `role="region"`, `aria-roledescription="carousel"`,
  each slide is `role="group"` with `aria-roledescription="slide"` and
  `aria-label="n of N"`. Inactive slides get `aria-hidden="true"`.
- **Controls** — icon-only buttons have `aria-label`s; progress segments are
  real buttons with labels and `aria-current="true"` on the active one.
- **Announcements** — a visually hidden `aria-live="polite"` region announces
  `Story n of N: title` after every slide change.
- **Keyboard** — the carousel region is focusable (`tabindex="0"`); Left/Right
  arrow keys navigate from anywhere inside the showcase. `:focus-visible`
  outlines are defined for all controls.
- **Pause control** — required for auto-moving content; the pause button can be
  reached by keyboard and toggles its label between "Pause slideshow" and
  "Play slideshow".
- **Reduced motion** — the OS setting disables autoplay, Ken Burns motion,
  ambient glow drift, hero drift, smooth scrolling, and reveal transitions;
  content appears in its final state immediately.
- **Drag gesture fallback** — all drag-only actions have an equivalent button
  or keyboard path; `touch-action: pan-y` preserves vertical page scrolling.

---

## Performance notes

- Images below the fold use `loading="lazy"`; the hero photo loads eagerly.
- Google Fonts uses `display=swap` with `preconnect` hints.
- Carousel autoplay is a lightweight `requestAnimationFrame` loop that stops
  entirely when paused or off-screen.
- `will-change` is limited to carousel slides and progress fills.
- **Suggested production improvement:** convert the multi-megabyte JPEGs in
  `assets/images/` to compressed WebP/AVIF with responsive `srcset` sizes. The
  current files are kept at full quality for archival purposes.
- **Also consider:** adding an SVG favicon (none is included) and creating a
  `robots.txt` / sitemap once a production domain is known.

---

## Reusing this project

This codebase is intentionally small and dependency-free so it can serve as a
starting point for another portfolio or landing page:

1. **Copy the structure** — keep `assets/css/main.css` as the single stylesheet
   entry and preserve the order of `@import`s.
2. **Replace the brand layer first** — edit tokens in
   `assets/css/base/base.css`, then swap the colours inside the dark gradients
   in `hero.css`, `showcase.css`, and `contact.css`.
3. **Swap content in `index.html`** — replace headings, copy, contact links,
   image paths, `alt` text, and the carousel captions. Update the `<title>` and
   meta description too.
4. **Remove sections you do not need** — delete the corresponding `<section>`
   markup, its CSS file, and its `@import` from `main.css`. For example,
   removing the carousel means dropping `showcase.css`, the showcase section,
   and the `carousel.js` script tag; `reveal.js` still works independently for
   any remaining `.reveal` elements.
5. **Keep data hooks in sync** — if you reuse the carousel, keep every
   `data-carousel-*` attribute in the markup and add one `.progress-dot` per
   slide. If you rename CSS classes, update both the HTML and the selectors in
   `showcase.css` / `carousel.js`.
6. **Respect the assets** — the photography and A.J Captures logo belong to
   their owner. Replace them with your own images before publishing a derived
   site.

There is no license file in this repository; add one that matches your intended
usage before distributing the code.

---

## Browser support

Targets current evergreen browsers (Chrome, Edge, Firefox, Safari):

- CSS custom properties, Grid, Flexbox, `clamp()`, `aspect-ratio`
- 3D transforms and `perspective`
- `mask-image` with `-webkit-mask-image` prefix for Safari
- `backdrop-filter` (decorative; degrades gracefully)
- `IntersectionObserver`, Pointer Events, `requestAnimationFrame`
- `:focus-visible` (focus styling degrades to normal focus behaviour)

Graceful degradation: without JavaScript the hero, intro, services, contact,
footer, and first carousel slide are all still visible and readable; carousel
navigation and scroll reveals are enhancements.

---

## Credits

- Design and front-end implementation: A.J Captures landing page project.
- Typefaces: [Playfair Display](https://fonts.google.com/specimen/Playfair+Display)
  and [DM Sans](https://fonts.google.com/specimen/DM+Sans) via Google Fonts.
- Photography and logo: A.J Captures.
