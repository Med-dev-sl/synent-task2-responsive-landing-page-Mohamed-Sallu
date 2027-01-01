# A.J Captures — Responsive Landing Page

A warm, editorial single-page website for a photography studio. It pairs a
cinematic gradient hero with a 3D coverflow portfolio carousel, a structured
packages and pricing section with WhatsApp ordering, a service overview, and
direct contact options. Built with hand-written HTML, CSS, and
vanilla JavaScript — no framework or build step is needed at runtime. Optional
dev-only npm tooling adds formatting, linting, validation, and browser tests.

---

## Table of contents

1. [About the project](#about-the-project)
2. [Screenshots](#screenshots)
3. [Features](#features)
4. [Tech stack](#tech-stack)
5. [Project structure](#project-structure)
6. [Getting started](#getting-started)
7. [Page anatomy](#page-anatomy)
8. [Customization guide](#customization-guide)
   - [Brand tokens & typography](#brand-tokens--typography)
   - [Editing text and contact links](#editing-text-and-contact-links)
   - [Package pricing & WhatsApp orders](#package-pricing--whatsapp-orders)
   - [Images](#images)
   - [The "Selected Stories" carousel](#the-selected-stories-carousel)
   - [Scroll reveal animations](#scroll-reveal-animations)
   - [Mobile navigation menu](#mobile-navigation-menu)
   - [Responsive breakpoints](#responsive-breakpoints)
9. [JavaScript behavior](#javascript-behavior)
10. [Code quality & testing](#code-quality--testing)
11. [Accessibility](#accessibility)
12. [Performance notes](#performance-notes)
13. [Reusing this project](#reusing-this-project)
14. [Browser support](#browser-support)

---

## About the project

This is the landing page for **A.J Captures**, a photography brand focused on
weddings, portraits, celebrations, and families. The design goal is an
editorial, analog-warm feel:

- Deep espresso and chestnut browns blend into full-bleed photography.
- Playfair Display headings pair with calm DM Sans body copy.
- A muted gold accent (`#c3a77a`) is used sparingly for rules, icons, italics,
  and focus outlines. Small gold text on light surfaces uses the darker
  `--accent-ink` tone to meet WCAG AA contrast.
- Motion is slow, soft, and always optional (full `prefers-reduced-motion`
  support).

The page is a static site. You can open `index.html` directly in a browser or
serve the folder from any static host (GitHub Pages, Netlify, Vercel, S3, …).

---

## Screenshots

Side-by-side responsive view of the hero at desktop and mobile widths:

<p align="center">
  <img src="docs/screenshots/desktop.jpg" alt="A.J Captures landing page hero on desktop at 1440 px" width="720" />
  <img src="docs/screenshots/mobile.jpg" alt="A.J Captures landing page hero on mobile at 390 px" width="210" />
</p>

Full-page preview showing every section from hero to footer:

![Full-page preview of the A.J Captures landing page](docs/preview.jpg)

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
- **Packages & pricing** — 11 packages across Pre-Wedding, Wedding, and
  Naming Ceremony collections, laid out as scannable cards with prices in SLE
  and a clear list of what each tier includes.
- **WhatsApp order buttons** — every package card ends with a standard **Order
  via WhatsApp** button whose static `wa.me` link opens a chat with the
  collection, package name, and price prefilled, so the selected package is
  sent automatically.
- **Smart autoplay pausing** — pauses on mouse hover, keyboard focus, while
  dragging, when scrolled out of view, or when the browser tab is hidden.
- **Scroll reveal animations** — showcase heading and carousel animate in via
  `IntersectionObserver`; content remains visible if JavaScript is unavailable.
- **Stylish mobile menu** — at ≤ 760 px the inline nav becomes a slide-in
  espresso drawer with gold index numbers, staggered serif links (Portfolio,
  Packages, Services, Contact), a blurred page scrim, and a two-line hamburger
  that morphs into a close icon. The page behind it is marked `inert` for
  keyboard and screen-reader users.
- **Brand favicon** — the A.J Captures logo is linked as the browser tab and
  Apple touch icon (`assets/images/brand/favicon.png`, 180×180, ~10 KB).
- **Responsive layout** — tested from 320 px phones to 1440 px+ desktops using
  fluid `clamp()` sizing and three breakpoints.
- **Responsive, right-sized images** — hero and carousel photos ship two
  `srcset` widths with `sizes`, explicit `width`/`height` (no layout shift),
  and a preloaded LCP hero. The whole `assets/images/` set is ~3.15 MB.
- **Accessible markup** — semantic landmarks, labelled carousel controls, an
  `aria-live` slide announcement, visible keyboard focus rings, reduced-motion
  handling, and a visible pause control for auto-moving content.
- **Zero runtime dependencies** — no framework and no build step. Formatting,
  linting, validation, and Playwright tests are dev-only npm tools.
- **GitHub Actions CI** — every push and pull request checks formatting, lint,
  static validation, and browser behaviour.

---

## Tech stack

| Layer       | What is used                                                                                                                                                |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Markup      | HTML5, semantic landmarks (`header`, `main`, `section`, `article`, `footer`)                                                                                |
| Styling     | Modern CSS: custom properties, Grid, Flexbox, `clamp()`, `aspect-ratio`, 3D transforms, `mask-image`, `backdrop-filter`                                     |
| Behaviour   | Vanilla JavaScript (classic IIFEs, no modules/bundler): `IntersectionObserver`, `requestAnimationFrame`, Pointer Events, Web Animations API for the counter |
| Fonts       | Google Fonts: Playfair Display + DM Sans (loaded in `index.html`)                                                                                           |
| Dev tooling | Prettier, ESLint, Stylelint, html-validate, a zero-dependency asset validator, Playwright (Chrome)                                                          |
| CI          | GitHub Actions (`.github/workflows/ci.yml`)                                                                                                                 |

---

## Project structure

```text
Responsive_Landing_Page/
├── index.html                     # Single page: markup, comments, script tags
├── README.md                      # This guide
├── packages.md                    # Source package list used to build the pricing section
├── robots.txt                     # Allow all crawlers (add sitemap when domain is known)
├── package.json                   # Dev-only npm scripts and dependencies
├── package-lock.json              # Exact dependency versions for CI / npm ci
├── eslint.config.js               # ESLint flat config (browser scripts + Node tooling)
├── playwright.config.js           # Playwright config (installed Chrome, file:// tests)
├── .prettierrc.json / .prettierignore
├── .stylelintrc.json              # stylelint-config-standard
├── .htmlvalidate.json             # html-validate recommended rules
├── .editorconfig / .gitattributes # Shared editor and line-ending conventions
├── .gitignore                     # OS / editor junk, node_modules, test artifacts
├── .github/workflows/ci.yml       # Format → lint → validate → Playwright on push/PR
├── scripts/
│   └── validate.js                # Static checks + image weight budgets
├── tests/
│   └── site.spec.js               # Playwright smoke tests (desktop, mobile, no-JS)
├── docs/
│   ├── preview.jpg                # Compressed full-page preview used in Screenshots
│   └── screenshots/
│       ├── desktop.jpg            # 1440×900 desktop hero screenshot
│       └── mobile.jpg             # 390×844 mobile hero screenshot
└── assets/
    ├── css/
    │   ├── main.css               # Entry point — imports every stylesheet below
    │   ├── base/
    │   │   └── base.css           # Design tokens, reset, shared utilities, reduced-motion base
    │   ├── layout/
    │   │   ├── header.css         # Desktop header bar, brand mark, nav & CTA
    │   │   ├── menu.css           # Mobile hamburger trigger, slide-in drawer & scrim (≤760px)
    │   │   └── footer.css         # Site footer
    │   ├── sections/
    │   │   ├── hero.css           # Hero gradient, mask, glow, grain, entrance motion
    │   │   ├── intro.css          # Centered intro statement
    │   │   ├── showcase.css       # Carousel: 3D coverflow, controls, progress, reveals
    │   │   ├── packages.css       # Collections, pricing cards, WhatsApp order buttons
    │   │   ├── services.css       # Four service cards
    │   │   └── contact.css        # Dark contact call-to-action band
    │   └── responsive.css         # Page layout breakpoint overrides (980 / 760 / 440 px)
    ├── js/
    │   ├── reveal.js              # Scroll-reveal observer for `.reveal` elements
    │   ├── carousel.js            # Coverflow carousel: autoplay, controls, drag, keyboard
    │   └── menu.js                # Mobile drawer: toggle, inert page, focus management, Escape/scrim close
    └── images/
        ├── brand/
        │   ├── logo.png           # 512×512 brand mark used in header & footer
        │   └── favicon.png        # 180×180 logo-derived tab / touch icon
        ├── hero/
        │   ├── ajc16.jpg          # Hero photograph, 1920×2880 (desktop/large)
        │   └── ajc16-960.jpg      # Hero photograph, 960×1440 (small screens)
        └── portfolio/             # Carousel photographs: each has 1200×1500 + 640×800 variants
            ├── ajc_0480.jpg / ajc_0480-640.jpg
            ├── ajc_4039.jpg / ajc_4039-640.jpg
            ├── IMG_5673.jpg / IMG_5673-640.jpg
            ├── ajc_3866.jpg / ajc_3866-640.jpg
            └── ajc_3980.jpg / ajc_3980-640.jpg
```

### Why this structure?

- **One entry point per language.** `assets/css/main.css` imports modules in
  cascade order; `index.html` loads `reveal.js`, `carousel.js`, and `menu.js`
  with `defer`.
- **CSS grouped by responsibility.** Base tokens, layout chrome, sections, and
  responsive overrides each have an obvious home. The mobile menu owns its own
  responsive rules in `layout/menu.css` so all drawer behaviour lives in one
  file. `responsive.css` handles page-level layout and is imported last so its
  breakpoint overrides win the cascade.
- **JavaScript split by feature.** Reveal, carousel, and mobile-menu logic are
  independent IIFEs that share no globals, so any one can be removed or reused
  alone.
- **No ES modules on purpose.** Classic deferred scripts work when the page is
  opened directly from disk (`file://`), where module imports would be blocked
  by browser CORS rules.
- **Tooling is dev-only.** `package.json`, configs, `scripts/`, and `tests/` are
  never loaded by the page. The deployable site is just `index.html`, `robots.txt`,
  and `assets/`.

---

## Getting started

### Option 1 — open the file directly

Double-click `index.html` (or drag it into a browser). Everything works,
including the carousel and mobile menu, because no bundler or module loader is
used. Fonts come from Google Fonts when online; the page falls back to Georgia
/ Arial offline.

### Option 2 — run a local static server (recommended while editing)

From the project root:

```bash
# Python 3 (pre-installed on macOS / Linux)
python3 -m http.server 8080

# or via the npm alias
npm run serve

# or Node.js
npx serve .
```

Then visit <http://localhost:8080>.

### Option 3 — run the quality checks

The site itself has no runtime dependencies. For the dev tools, install Node 20+
once:

```bash
npm install          # installs Prettier, ESLint, Stylelint, html-validate, Playwright
npm run format:check # Prettier check (no writes)
npm run lint         # JS + CSS + HTML linters + custom validator
npm test             # Playwright browser tests (uses installed Google Chrome)
npm run check        # all three in sequence
```

Useful individual scripts:

| Script                          | What it does                                                           |
| ------------------------------- | ---------------------------------------------------------------------- |
| `npm run format`                | Format the project with Prettier (writes changes)                      |
| `npm run format:check`          | Fail if any file is not Prettier-formatted                             |
| `npm run lint`                  | Runs `lint:js`, `lint:css`, `lint:html`, then `validate`               |
| `npm run lint:js`               | ESLint on browser scripts and Node tooling                             |
| `npm run lint:css`              | Stylelint (`stylelint-config-standard`) on `assets/css/**/*.css`       |
| `npm run lint:html`             | html-validate on `index.html`                                          |
| `npm run validate`              | `scripts/validate.js`: asset references, IDs, img attrs, image budgets |
| `npm test` / `npm run test:e2e` | Playwright tests in headless Chrome over `file://`                     |
| `npm run check`                 | Format check + full lint + Playwright tests                            |

The Playwright config launches the locally installed Google Chrome
(`channel: "chrome"`) rather than downloading a separate browser. Google Fonts
requests are stubbed during tests so the suite is offline-safe. On a fresh
machine, install Chrome or run `npx playwright install chrome`.

### Deploying

Upload the deployable files (or connect the repo) to any static host. There is
nothing to build. `node_modules/`, tests, and tool configs are ignored by the
site and need not be uploaded. If you deploy to a subfolder (for example a
GitHub Pages project site), all asset paths in `index.html` and
`assets/css/main.css` are relative, so it works out of the box. Keep the
`assets/` folder structure intact.

CI (`.github/workflows/ci.yml`) runs `format:check`, `lint`, and `npm test` on
every push to `main` and every pull request.

---

## Page anatomy

`index.html` is commented with section banners. Top to bottom:

| Section            | Element / id                   | Stylesheet                              | Notes                                                                                                                                         |
| ------------------ | ------------------------------ | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Header             | `.site-header`                 | `layout/header.css` + `layout/menu.css` | Logo links to `#`; inline nav + CTA on desktop, hamburger drawer at ≤ 760 px; nav links to `#portfolio`, `#packages`, `#services`, `#contact` |
| Hero               | `section.hero#work`            | `sections/hero.css`                     | Photo + gradient panel, headline, CTA to `#contact`                                                                                           |
| Intro              | `section.intro.intro--compact` | `sections/intro.css`                    | `intro--compact` reduces bottom spacing before the showcase                                                                                   |
| Portfolio carousel | `section.showcase#portfolio`   | `sections/showcase.css`                 | Root hook `[data-carousel]`; contains all slides and controls                                                                                 |
| Packages           | `section.packages#packages`    | `sections/packages.css`                 | Three collections, 11 `.package-card` articles, static WhatsApp order links                                                                   |
| Services           | `section.services#services`    | `sections/services.css`                 | Four `.service-card` articles in a grid                                                                                                       |
| Contact            | `section.contact#contact`      | `sections/contact.css`                  | Business address, email, WhatsApp, and phone actions                                                                                          |
| Footer             | `footer.site-footer`           | `layout/footer.css`                     | Logo, tagline, business address, quick links, copyright                                                                                       |

The header and footer are not sticky; navigation anchors scroll smoothly thanks
to `scroll-behavior: smooth` in `base.css`.

---

## Customization guide

### Brand tokens & typography

Shared design tokens live in `assets/css/base/base.css`:

```css
:root {
  --ink: #282520; /* primary text */
  --ink-soft: #5e5a53; /* nav / small labels */
  --muted: #6b675f; /* secondary body copy (AA on --paper) */
  --paper: #f7f5f0; /* page background */
  --paper-deep: #efebe3; /* light hover surface */
  --line: #dedbd4; /* hairlines */
  --line-strong: #c9c3b9; /* borders / outlines */
  --accent: #c3a77a; /* decorative gold (rules, icons, dark bg text) */
  --accent-ink: #806742; /* gold text on light surfaces (AA contrast) */
  --accent-soft: #e0d3bd; /* eyebrow text on dark backgrounds */
  --espresso: #1b120c; /* dark section base */
  --serif: "Playfair Display", Georgia, serif;
  --sans: "DM Sans", Arial, sans-serif;
  --ease-out-soft: cubic-bezier(0.22, 0.75, 0.22, 1);
  --duration-fast: 180ms;
  --duration-base: 320ms;
  --duration-slow: 520ms;
  --grain: url("data:image/svg+xml,..."); /* film grain texture */
}
```

- **Change colours** by editing these variables. Section-specific dark
  gradients (hero, showcase, contact) use literal colour stops in their own
  files — search for `background-image` / `background` in
  `assets/css/sections/hero.css`, `showcase.css`, and `contact.css` to re-tint
  them. The mobile drawer gradient lives in `assets/css/layout/menu.css`.
- **Gold text on light backgrounds** must use `--accent-ink` (or another colour
  with at least 4.5:1 contrast on `--paper`); `--accent` is too light for small
  text on light surfaces.
- **Change fonts** in two places: the Google Fonts `<link>` in `index.html`
  and the `--serif` / `--sans` tokens in `base.css`.
- **Change the hero gradient** in `.hero` and `.hero-shade` inside
  `assets/css/sections/hero.css`. The photo is masked into the gradient by
  `-webkit-mask-image` / `mask-image` on `.hero-image`; the mobile version in
  `responsive.css` (≤ 760 px) switches the mask to a vertical fade.

### Editing text and contact links

All copy is plain HTML in `index.html`. Contact details appear in three places:

- `section.contact` — the business address (`<address class="contact-address">`),
  plus Email (`mailto:`), WhatsApp (`https://wa.me/...`), and Call (`tel:`)
  buttons.
- `footer.site-footer` — the address and quick links repeating the same
  destinations.

The address is **Plaza Hangha Road, Kenema, Sierra Leone**. It appears in both
`section.contact` and the footer; search `index.html` for `Plaza Hangha Road`
to update both places if the business moves.

- `section.packages#packages` — each order button repeats the WhatsApp number
  with a prefilled package message.

If the phone or WhatsApp number changes, search `index.html` for
`23278194890` and update every occurrence (contact links, package order links,
and the `tel:` link). External links already include
`target="_blank" rel="noopener noreferrer"`; keep that pattern for new tabs.
Update the `<title>`, meta description, and Open Graph tags at the top of
`index.html` if the brand or messaging changes.

### Package pricing & WhatsApp orders

The pricing copy comes from `packages.md` and lives in
`section.packages#packages` in `index.html`:

- `.package-groups` holds one `.package-group` per collection — Pre-Wedding,
  Wedding, and Naming Ceremony.
- Each collection starts with a tagline and an `h3`, followed by a
  `.package-grid` of `.package-card` articles. Three-package collections add
  `.package-grid--three` so the cards fill the desktop row evenly.
- A card contains its tier name (`h4`), the price (with the small `SLE` label
  in `.package-currency`), an `Includes` label, a `.package-features` list, and
  an `a.package-order` button pinned to the bottom of the card.

Order links are ordinary static anchors, so they work without JavaScript and
open the owner's WhatsApp chat (`https://wa.me/23278194890`) with the selected
package already typed into the message. Each message follows this pattern:

```text
Hello A.J Captures, I would like to order the {Collection} {Tier} package ({SLE price}). Please let me know the next steps.
```

For example, the Wedding Premium button links to:

```text
https://wa.me/23278194890?text=Hello%20A.J%20Captures%2C%20I%20would%20like%20to%20order%20the%20Wedding%20Premium%20package%20%28SLE%2010%2C000%29.%20Please%20let%20me%20know%20the%20next%20steps.
```

When editing the section:

1. Copy an existing `.package-card` inside the right collection, then update
   the tier name, price, and `<li>` features.
2. URL-encode the message in `href` (`encodeURIComponent(message)` in a browser
   console works) and include the new collection, tier, and price. Keep
   `target="_blank" rel="noopener noreferrer"` and the descriptive
   `aria-label="Order the … package via WhatsApp"`.
3. Styling lives in `assets/css/sections/packages.css`; layout overrides for
   the 4 → 2 → 1 column grid live in `assets/css/responsive.css`.
4. If you add a package, update the counts/packages assertions in
   `tests/site.spec.js` at the same time.

The Packages link lives in the shared `#site-menu` nav (desktop header and
mobile drawer). If you add or reorder menu links, keep the `.nav-index`
numbers and the drawer stagger delays in `layout/menu.css` in sync.

### Images

All images are compressed JPEG/PNG chosen for universal browser support.

| Location                             | Variants                                                             | Purpose                                                                                   |
| ------------------------------------ | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `assets/images/brand/logo.png`       | 512×512, ~50 KB                                                      | Header & footer brand mark (cropped in a 132×70 px header frame / 110×58 px footer frame) |
| `assets/images/brand/favicon.png`    | 180×180, ~10 KB                                                      | Browser tab favicon & Apple touch icon                                                    |
| `assets/images/hero/ajc16.jpg`       | 1920×2880, ~930 KB; plus `ajc16-960.jpg` (960×1440, ~260 KB)         | Hero photo; `srcset` picks the smaller file on narrow / low-DPR screens                   |
| `assets/images/portfolio/<name>.jpg` | 1200×1500 (~190–420 KB); plus `<name>-640.jpg` (640×800, ~55–140 KB) | Carousel cards; `srcset` picks the 640 px file for cards displayed ≤ 640 px wide          |

The whole `assets/images/` set is ~3.15 MB. Tips when swapping images:

- Use a **4:5 portrait crop** for carousel images so the card crop is faithful.
- Keep **both width variants** for each hero/carousel image and update every
  `srcset`/`sizes` pair in `index.html`. Match the intrinsic `width`/`height`
  attributes to the large variant so the aspect ratio and layout stay stable.
- The hero `<link rel="preload">` also lists both hero candidates — update its
  `href` and `imagesrcset` if you rename the hero or change its widths.
- Put descriptive `alt` text on content images; the brand logos use `alt=""`
  because the link already has an `aria-label`.
- Carousel slides support a per-image focal point via an inline custom property:
  ```html
  <img src="assets/images/portfolio/photo.jpg" alt="…" style="--focus: 50% 30%" />
  ```
  `--focus` maps to `object-position`; use it to keep faces in frame.
- On macOS you can regenerate variants with built-in `sips`:
  ```bash
  sips --resampleWidth 1200 -s format jpeg -s formatOptions 82 photo.jpg --out assets/images/portfolio/photo.jpg
  cp assets/images/portfolio/photo.jpg /tmp/photo-640.jpg
  sips --resampleWidth 640 -s format jpeg -s formatOptions 80 /tmp/photo-640.jpg
  # move /tmp/photo-640.jpg to assets/images/portfolio/photo-640.jpg
  ```
- `npm run validate` enforces an image budget: **≤ 1 MB per image** and
  **≤ 4 MB total** in `assets/images/`. If you add photos or replace them with
  heavier files, the check will fail until you compress or resize them.

### The "Selected Stories" carousel

#### Markup hook reference

| Attribute                                   | Element                        | Required    | Purpose                                                                                                                                     |
| ------------------------------------------- | ------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `data-carousel`                             | wrapper (`.showcase-inner`)    | yes         | Root for the carousel script                                                                                                                |
| `data-autoplay="5600"`                      | same wrapper                   | no          | Milliseconds between advances. Omit for 5600 ms default; set `"0"` to disable autoplay (hides the pause button, fills the progress segment) |
| `data-carousel-track`                       | `.carousel-track`              | yes         | 3D stage; receives the `--drag-x` drag offset                                                                                               |
| `data-carousel-slide`                       | each `.carousel-slide` article | yes         | One slide; add `data-title` for screen-reader announcements                                                                                 |
| `data-carousel-prev` / `data-carousel-next` | buttons                        | recommended | Previous / next controls                                                                                                                    |
| `data-carousel-pause`                       | button                         | recommended | Pause/play toggle for autoplay                                                                                                              |
| `data-carousel-dot`                         | buttons                        | recommended | One per slide; each must contain `<span class="progress-fill"></span>`                                                                      |
| `data-carousel-current`                     | span                           | recommended | Two-digit current slide counter                                                                                                             |
| `data-carousel-live`                        | `.sr-only` element             | recommended | `aria-live="polite"` status text                                                                                                            |

#### How the layout works

JavaScript gives every slide a `data-offset` between `-2` and `2` relative to
the active slide, and `showcase.css` maps each offset to custom properties
(`--x`, `--y`, `--scale`, `--ry`, `--alpha`, `--dim`, `--blur`):

| Offset | Meaning          | Visual                                                                              |
| ------ | ---------------- | ----------------------------------------------------------------------------------- |
| `0`    | Active slide     | Centre, full scale, full colour, Ken Burns zoom, caption visible                    |
| `±1`   | Neighbours       | Shifted sideways, slightly smaller, tilted in 3D, dimmed & clickable                |
| `±2`   | Off-stage buffer | Invisible (`--alpha: 0`); absorbs the wrap-around so no card flies across the stage |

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
   - the image `src`, `srcset` (add a `-640.jpg` candidate plus `sizes`),
     `width`/`height`, `alt`, and optional `style="--focus: 50% 30%"`,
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

### Mobile navigation menu

At ≤ 760 px the inline nav is replaced by a hamburger button and a right-side
drawer:

- **Markup** — `button.menu-toggle[data-menu-toggle][aria-controls="site-menu"]`
  controls `nav.main-nav#site-menu`. The scrim is `[data-menu-close]`. The
  drawer reuses the same nav links; `.nav-cta`, `.nav-index`, and
  `.nav-footnote` are mobile-only extras inside the nav.
- **Styling** — all trigger, icon-morph, drawer, scrim, and mobile-only link
  styles live in `assets/css/layout/menu.css`, including its `≤ 760px` and
  `≤ 440px` blocks. That keeps the drawer gradient, grain, blurred scrim,
  staggered link entrance, and compact-phone metrics in one place. The closed
  drawer is revealed with a `clip-path` wipe so the fixed panel stays inside
  the viewport box and never adds horizontal scroll width. The desktop header
  bar itself stays in `layout/header.css`.
- **State** — `assets/js/menu.js` toggles `body.menu-open` and
  `aria-expanded`, swaps the button label between "Open menu" and "Close
  menu", locks page scroll, marks `main`, `footer`, and the header brand logo
  as `inert` while open (removing `inert` on close), and closes on Escape,
  scrim click, link click, or resizing above 760 px. Focus moves to the first
  drawer link on open and returns to the toggle when closing via Escape or the
  scrim.
- **No-JS fallback** — drawer styles are scoped under `html.js`; without
  JavaScript the links stay inline and the toggle is hidden.
- **Tuning** — panel width is `min(86vw, 380px)` (90vw / 340px at ≤ 440 px);
  transition timings are on `.js .main-nav`, `.menu-toggle-box span`, and the
  `drawer-link-in` / `drawer-fade-in` keyframes in `layout/menu.css`.

### Responsive breakpoints

Page-level overrides live in `assets/css/responsive.css`; the mobile menu owns
its own breakpoints in `assets/css/layout/menu.css`.

| Breakpoint | What changes                                                                                                                                                                                                                                                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `≤ 980px`  | Showcase header stacks (title above controls); carousel card size and side-card spread tighten; packages switch from 4 to 2 columns and tighten padding/type                                                                                                                                                                                |
| `≤ 760px`  | Header switches to logo + hamburger (`responsive.css`) and the nav becomes the slide-in drawer (`menu.css`); hero photo goes full-width with bottom gradient and caption hidden; intro padding tightens; showcase cards shrink, hint text hidden; packages tighten spacing (still 2 columns); services grid becomes 2 columns; footer wraps |
| `≤ 440px`  | Drawer narrows and tightens link metrics (`menu.css`); buttons and carousel controls shrink; header padding, hero type/spacing tighten; slide caption type reduces; packages switch to 1 column and cards compact; service cards compact                                                                                                    |

Card sizing itself is fluid via `clamp()` and `min()` inside each media query,
so intermediate widths scale smoothly.

---

## JavaScript behavior

All three scripts are self-contained IIFEs loaded with `defer`, in this order:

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
3. **`assets/js/menu.js`** — wires the mobile hamburger drawer. Key pieces:
   - `openMenu()` / `closeMenu()` — toggle `body.menu-open` and ARIA state,
     lock scroll, mark the page background `inert`, move focus to the first
     drawer link, and optionally return focus to the toggle.
   - Event bindings — toggle click, scrim click, drawer link click, Escape,
     Tab focus cycling between links and toggle, and a `matchMedia` listener
     that closes the drawer when crossing into desktop layout.

Runtime state classes:

| Class          | Applied to                         | Meaning                                                   |
| -------------- | ---------------------------------- | --------------------------------------------------------- |
| `.menu-open`   | `body`                             | Mobile drawer is open; page scroll is locked              |
| `.is-playing`  | `.showcase`                        | Autoplay is currently running                             |
| `.no-autoplay` | `.showcase`                        | Autoplay disabled (reduced motion or `data-autoplay="0"`) |
| `.is-dragging` | `.carousel`                        | A pointer drag is active; transitions are disabled        |
| `.is-active`   | `.carousel-slide`, `.progress-dot` | Current slide / progress segment                          |
| `.is-paused`   | `.carousel-pause`                  | Button shows the play icon and label is "Play slideshow"  |
| `.is-visible`  | any `.reveal`                      | Element has entered the viewport                          |

Inline custom properties set by JS: `--drag-x` on `.carousel-track` and
`transform: scaleX(…)` on `.progress-fill`.

---

## Code quality & testing

The runtime site stays dependency-free, but the repository ships a complete
quality setup for contributors.

| Tool                                        | Command                           | What it guards                                                                                                                                                                                                                                                                       |
| ------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Prettier](https://prettier.io/)            | `npm run format` / `format:check` | Consistent formatting across HTML, CSS, JS, JSON, Markdown, YAML                                                                                                                                                                                                                     |
| [ESLint](https://eslint.org/)               | `npm run lint:js`                 | Browser scripts (classic globals, `no-unused-vars`, `eqeqeq`, `prefer-const`) and Node ESM tooling                                                                                                                                                                                   |
| [Stylelint](https://stylelint.io/)          | `npm run lint:css`                | `stylelint-config-standard` rules across all CSS modules                                                                                                                                                                                                                             |
| [html-validate](https://html-validate.org/) | `npm run lint:html`               | HTML validity, accessibility-related structure, heading/id nesting                                                                                                                                                                                                                   |
| `scripts/validate.js`                       | `npm run validate`                | Every local `href`/`src`/`srcset`/`@import`/`url()` resolves; no duplicate IDs; every `<img>` has `alt`, `width`, and `height`; `target="_blank"` links include `rel="noopener"`; image weight budgets (`≤ 1 MB` each, `≤ 4 MB` total)                                               |
| [Playwright](https://playwright.dev/)       | `npm test`                        | Headless Chrome tests over `file://`: all local assets and responsive images load without console errors; desktop nav and no-overflow; carousel buttons/dots/keyboard/pause; mobile drawer open/close, focus cycle, `inert` background, 320 px overflow; full no-JavaScript fallback |

`npm run check` runs formatting, all linters, the custom validator, and the
browser suite in one go. `.github/workflows/ci.yml` runs the same gates on
every push to `main` and every pull request, using `npm ci` with the committed
`package-lock.json`.

Notes:

- The Playwright suite runs against the locally installed Google Chrome
  (`channel: "chrome"`), so no separate browser download is needed locally. CI
  installs Chrome before running tests.
- Tests stub Google Fonts requests so results do not depend on network access
  or font timing.
- `scripts/validate.js` has no npm dependencies; run it alone with
  `node scripts/validate.js`.
- When adding a new section or asset, run `npm run check` before committing.
- **Linter config notes** — `.stylelintrc.json` keeps `max-width` media-query
  notation, allows the BEM `--` modifier class (`.intro--compact`), permits the
  deliberate `-webkit-` prefixes needed by Safari for masking, clipping, and
  backdrop blur, and leaves empty-line styling to Prettier.
  `.htmlvalidate.json` matches Prettier's lowercase doctype and allows the
  inline `style="--focus: …"` custom-property hooks used by carousel images.

---

## Accessibility

- **Landmarks & headings** — `header`, `nav[aria-label]`, `main`, labelled
  sections, `footer`; one `h1` in the hero and sequential `h2` → `h3` (and
  `h4` for package tiers) in the page flow.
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
- **Package cards** — each collection has a real `h3` and each tier an `h4`;
  inclusion lists are semantic `<ul>`s; check marks are drawn in CSS so they
  are not read aloud; every order link has a descriptive `aria-label` naming
  the collection and tier and a visible `:focus-visible` outline.
- **Reduced motion** — the OS setting disables autoplay, Ken Burns motion,
  ambient glow drift, hero drift, smooth scrolling, reveal transitions, and
  drawer stagger delays; content appears in its final state immediately.
- **Drag gesture fallback** — all drag-only actions have an equivalent button
  or keyboard path; `touch-action: pan-y` preserves vertical page scrolling.
- **Mobile menu** — the hamburger uses `aria-controls` + `aria-expanded` and
  changes its accessible label to "Close menu". Opening moves focus to the
  first link; Escape, the scrim, or a link click closes it with focus returned
  to the toggle where appropriate. Tab/Shift+Tab cycle within the drawer links
  and toggle, `visibility: hidden` keeps the closed drawer out of the tab order,
  and `inert` on `main`, `footer`, and the header brand logo blocks assistive
  tech and pointer interaction with the page behind the open drawer. Without
  JavaScript the links stay visible inline.
- **Favicon** — linked as `rel="icon"` and `rel="apple-touch-icon"` from the
  resized brand logo; the logo images themselves stay decorative (`alt=""`)
  because their links are labelled.
- **Contrast** — body copy uses `--muted` on `--paper` (≈5.2:1); small gold
  text on light sections uses `--accent-ink`; gold on dark surfaces uses
  `--accent` / `--accent-soft` (well above 4.5:1). Check any new colour pair
  before shipping.

---

## Performance notes

- **Responsive images** — the hero ships 960 px and 1920 px variants; each
  carousel photo ships 640 px and 1200 px variants. `srcset` and `sizes` let
  mobile visitors avoid downloading desktop-sized files.
- **LCP hero preload** — `index.html` preloads the hero with `imagesrcset`,
  `imagesizes="100vw"`, and `fetchpriority="high"`; the hero `<img>` also uses
  `fetchpriority="high"` and `decoding="async"`.
- **No layout shift** — every `<img>` has explicit intrinsic `width`/`height`
  plus CSS `aspect-ratio` frames around it.
- **Lazy loading** — carousel photos use `loading="lazy"` and
  `decoding="async"`; only the hero is eager.
- **Managed image weight** — the image set totals ~3.15 MB (largest file
  ~930 KB); the brand logo was reduced to 512×512 (~50 KB) and the favicon is
  ~10 KB. `npm run validate` enforces per-file and total budgets.
- **Fonts** — Google Fonts uses `display=swap` with `preconnect` hints; the
  page falls back to Georgia / Arial offline or if the request fails.
- **JavaScript** — carousel autoplay is a lightweight `requestAnimationFrame`
  loop that stops entirely when paused or off-screen; `will-change` is limited
  to carousel slides and progress fills; scripts are deferred.
- **Future option** — JPEG/PNG variants were chosen for zero-config
  compatibility. Converting to WebP/AVIF with `<picture>` would cut bytes
  further if your hosting and browser-support targets allow it.

---

## Reusing this project

This codebase is intentionally small and framework-free so it can serve as a
starting point for another portfolio or landing page:

1. **Copy the structure** — keep `assets/css/main.css` as the single stylesheet
   entry and preserve the order of `@import`s.
2. **Replace the brand layer first** — edit tokens in
   `assets/css/base/base.css`, then swap the colours inside the dark gradients
   in `hero.css`, `showcase.css`, `contact.css`, and `layout/menu.css`.
3. **Swap content in `index.html`** — replace headings, copy, contact links,
   package names/prices/inclusions and WhatsApp order links, image paths,
   `srcset`/`sizes`, `width`/`height`, `alt` text, and carousel captions.
   Update the `<title>`, meta description, Open Graph tags, and favicon too.
4. **Remove sections you do not need** — delete the corresponding `<section>`
   markup, its CSS file, and its `@import` from `main.css`. For example,
   removing the carousel means dropping `showcase.css`, the showcase section,
   and the `carousel.js` script tag; removing packages means dropping
   `packages.css`, the `#packages` section, and its `#packages` menu link.
   `reveal.js` still works independently for any remaining `.reveal` elements.
   Replacing the header? Drop `menu.js`, the `[data-menu-toggle]` button /
   scrim, and `layout/menu.css` (plus the mobile header layout rule in
   `responsive.css`).
5. **Keep data hooks in sync** — if you reuse the carousel, keep every
   `data-carousel-*` attribute in the markup and add one `.progress-dot` per
   slide. If you rename CSS classes, update both the HTML and the selectors in
   `showcase.css` / `carousel.js`.
6. **Reuse the tooling (optional)** — copy `package.json`,
   `package-lock.json`, the config files, `scripts/validate.js`, `tests/`, and
   `.github/workflows/ci.yml`; update the image budgets or selectors in the
   validator/tests if your content differs. If you do not want the Node
   toolchain, delete those files and the site still works as plain static
   files.
7. **Respect the assets** — the photography and A.J Captures logo belong to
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
- `inert` for the open mobile drawer (Safari 15.5+, Chrome 102+, Firefox 112+;
  without it, focus cycling and the scrim still limit interaction)
- `:focus-visible` (focus styling degrades to normal focus behaviour)

Graceful degradation: without JavaScript the hero, intro, packages, services,
contact, footer, and first carousel slide are all still visible and readable,
and package order links still open WhatsApp normally; carousel navigation,
scroll reveals, and the mobile drawer are enhancements.

---

## Credits

- Design and front-end implementation: A.J Captures landing page project.
- Typefaces: [Playfair Display](https://fonts.google.com/specimen/Playfair+Display)
  and [DM Sans](https://fonts.google.com/specimen/DM+Sans) via Google Fonts.
- Photography and logo: A.J Captures.
