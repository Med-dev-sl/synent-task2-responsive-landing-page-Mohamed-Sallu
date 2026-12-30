import { test, expect } from "@playwright/test";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_URL = pathToFileURL(path.join(ROOT, "index.html")).href;

/** Neutralise third-party Google Fonts so tests are offline-safe and fast. */
async function stubRemoteFonts(page) {
  await page.route(/fonts\.(?:googleapis|gstatic)\.com/, (route) =>
    route.fulfill({ status: 200, contentType: "text/css", body: "" })
  );
}

async function gotoSite(page) {
  await stubRemoteFonts(page);
  await page.goto(SITE_URL);
  await page.waitForFunction(
    () =>
      document.documentElement.classList.contains("js") &&
      Boolean(document.querySelector("[data-carousel]"))
  );
}

test.describe("A.J Captures landing page", () => {
  test("loads all local assets, responsive images and favicon without errors", async ({ page }) => {
    const consoleErrors = [];
    page.on("pageerror", (error) => consoleErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });

    await gotoSite(page);
    await expect(page).toHaveTitle(/A\.J Captures/);
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
      "href",
      "assets/images/brand/favicon.png"
    );

    // Walk the page so lazy-loaded carousel images are requested.
    await page.evaluate(async () => {
      const step = Math.round(window.innerHeight * 0.8);
      for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 80));
      }
      window.scrollTo(0, 0);
    });

    await page.waitForFunction(
      () => [...document.images].every((img) => img.complete && img.naturalWidth > 0),
      null,
      { timeout: 15_000 }
    );

    const images = await page.evaluate(() =>
      [...document.images].map((img) => ({
        src: img.currentSrc || img.src,
        srcset: Boolean(img.getAttribute("srcset")),
        width: img.naturalWidth,
        hasDimensions: Boolean(img.getAttribute("width") && img.getAttribute("height")),
      }))
    );

    expect(images).toHaveLength(8); // 2 logos + hero + 5 carousel slides
    for (const image of images) {
      expect(image.width, image.src).toBeGreaterThan(0);
      expect(image.hasDimensions, image.src).toBe(true);
    }
    // Hero and all five carousel images ship responsive srcset candidates.
    expect(images.filter((image) => image.srcset).length).toBe(6);
    expect(consoleErrors).toEqual([]);
  });

  test("shows the business address in the contact section and footer", async ({ page }) => {
    await gotoSite(page);
    const address = "Plaza Hangha Road, Kenema, Sierra Leone";
    await expect(page.locator("#contact address.contact-address")).toContainText(address);
    await expect(page.locator("footer .footer-address")).toHaveText(address);
  });

  test("desktop header keeps the inline nav and avoids horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await gotoSite(page);

    await expect(page.locator("[data-menu-toggle]")).toBeHidden();
    const nav = page.locator("#site-menu");
    await expect(nav).toBeVisible();
    await expect(nav).toHaveCSS("position", "static");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBe(0);

    for (const anchor of ["#portfolio", "#packages", "#services", "#contact"]) {
      await expect(nav.locator(`a[href="${anchor}"]`).first()).toBeVisible();
    }
    await expect(nav.locator('a[href="#packages"]')).toContainText("Packages");

    await nav.locator('a[href="#packages"]').click();
    await expect(page).toHaveURL(/#packages$/);
    await expect(page.locator("#packages")).toBeInViewport();

    await nav.locator('a[href="#services"]').click();
    await expect(page).toHaveURL(/#services$/);
  });

  test("packages section lists every collection and orders via WhatsApp with package details", async ({
    page,
  }) => {
    await gotoSite(page);
    const packages = page.locator("#packages");
    await expect(packages).toBeVisible();
    await expect(packages.locator(".package-group")).toHaveCount(3);
    await expect(packages.locator(".package-grid")).toHaveCount(3);
    await expect(packages.locator(".package-group h3")).toHaveText([
      "Pre-Wedding",
      "Wedding",
      "Naming Ceremony",
    ]);
    await expect(packages.locator(".package-card")).toHaveCount(11);
    await expect(packages.locator(".package-order")).toHaveCount(11);

    const cards = await packages.locator(".package-card").evaluateAll((items) =>
      items.map((card) => {
        const link = card.querySelector(".package-order");
        const url = new URL(link.getAttribute("href"));
        return {
          name: card.querySelector("h4")?.textContent.trim(),
          price: card.querySelector(".package-price")?.textContent.replace(/\s+/g, " ").trim(),
          features: [...card.querySelectorAll(".package-features li")].map((item) =>
            item.textContent.trim()
          ),
          label: link.getAttribute("aria-label"),
          target: link.getAttribute("target"),
          rel: link.getAttribute("rel"),
          origin: url.origin,
          pathname: url.pathname,
          text: url.searchParams.get("text"),
        };
      })
    );

    const expected = [
      {
        category: "Pre-Wedding",
        name: "Basic",
        price: "SLE 1,500",
        features: ["15 Edited Photos", "1 Medium Frame", "1 Reel Video", "Online Delivery"],
      },
      {
        category: "Pre-Wedding",
        name: "Standard",
        price: "SLE 2,500",
        features: [
          "30 Edited Photos",
          "1 Large Frame",
          "2 Reel Videos",
          "Creative Posing & Direction",
          "Online Delivery",
        ],
      },
      {
        category: "Pre-Wedding",
        name: "Premium",
        price: "SLE 4,000",
        features: [
          "50 Edited Photos",
          "2 Premium Frames",
          "3 Reel Videos",
          "Creative Concept & Posing Direction",
          "Online Delivery",
        ],
      },
      {
        category: "Pre-Wedding",
        name: "Luxury",
        price: "SLE 6,000",
        features: [
          "70+ Edited Photos",
          "2 Premium Frames",
          "5 Reel Videos",
          "Cinematic Pre-Wedding Highlight Video",
          "Creative Concept Planning",
          "Priority Delivery",
        ],
      },
      {
        category: "Wedding",
        name: "Basic",
        price: "SLE 4,000",
        features: [
          "Traditional Wedding Coverage",
          "Photography",
          "30 Edited Photos",
          "1 Medium Frame",
          "Online Delivery",
        ],
      },
      {
        category: "Wedding",
        name: "Standard",
        price: "SLE 6,000",
        features: [
          "Traditional Wedding Coverage",
          "White Wedding Coverage",
          "Photography",
          "60 Edited Photos",
          "1 Large Frame",
          "2 Reel Videos",
          "Online Delivery",
        ],
      },
      {
        category: "Wedding",
        name: "Premium",
        price: "SLE 10,000",
        features: [
          "Traditional Wedding Coverage",
          "White Wedding Coverage",
          "Photography & Videography",
          "100 Edited Photos",
          "2 Premium Frames",
          "3 Reel Videos",
          "Wedding Highlight Video",
          "Online Delivery",
        ],
      },
      {
        category: "Wedding",
        name: "Luxury",
        price: "SLE 15,000",
        features: [
          "Traditional & White Wedding Coverage",
          "Photography & Videography",
          "Pre-Wedding Photoshoot",
          "150 Edited Photos",
          "2 Premium Frames",
          "5 Reel Videos",
          "Full Wedding Highlight Video",
          "Wedding Invitation Design",
          "Large Wedding Banner",
          "Priority Delivery",
        ],
      },
      {
        category: "Naming Ceremony",
        name: "Basic",
        price: "SLE 1,500",
        features: [
          "Naming Ceremony Coverage",
          "Photography",
          "15 Edited Photos",
          "1 Medium Frame",
          "Online Delivery",
        ],
      },
      {
        category: "Naming Ceremony",
        name: "Standard",
        price: "SLE 2,500",
        features: [
          "Naming Ceremony Coverage",
          "Photography",
          "30 Edited Photos",
          "1 Large Frame",
          "1 Reel Video",
          "Online Delivery",
        ],
      },
      {
        category: "Naming Ceremony",
        name: "Premium",
        price: "SLE 4,000",
        features: [
          "Full Naming Ceremony Coverage",
          "Photography & Videography",
          "50 Edited Photos",
          "2 Premium Frames",
          "2 Reel Videos",
          "Highlight Video",
          "Online Delivery",
        ],
      },
    ];

    expect(cards).toHaveLength(expected.length);
    cards.forEach((card, index) => {
      const spec = expected[index];
      expect(card.name).toBe(spec.name);
      expect(card.price).toBe(spec.price);
      expect(card.features).toEqual(spec.features);
      expect(card.label).toBe(`Order the ${spec.category} ${spec.name} package via WhatsApp`);
      expect(card.target).toBe("_blank");
      expect(card.rel).toBe("noopener noreferrer");
      expect(card.origin).toBe("https://wa.me");
      expect(card.pathname).toBe("/23278194890");
      expect(card.text).toBe(
        `Hello A.J Captures, I would like to order the ${spec.category} ${spec.name} package (${spec.price}). Please let me know the next steps.`
      );
    });
  });

  test("carousel navigates via buttons, dots and keyboard, and toggles pause", async ({ page }) => {
    await gotoSite(page);
    await page.locator("#portfolio").scrollIntoViewIfNeeded();

    const counter = page.locator("[data-carousel-current]");
    await expect(counter).toHaveText("01");

    await page.locator("[data-carousel-next]").click();
    await expect(counter).toHaveText("02");

    await page.locator("[data-carousel-dot]").nth(3).click();
    await expect(counter).toHaveText("04");

    await page.locator(".carousel").focus();
    await page.keyboard.press("ArrowRight");
    await expect(counter).toHaveText("05");

    const pause = page.locator("[data-carousel-pause]");
    await expect(pause).toHaveAttribute("aria-label", "Pause slideshow");
    await pause.click();
    await expect(pause).toHaveAttribute("aria-label", "Play slideshow");
    await expect(pause).toHaveClass(/is-paused/);
  });
});

test.describe("mobile navigation drawer", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("opens accessibly, locks scroll, inerts the page, and closes from Escape / scrim / link", async ({
    page,
  }) => {
    await gotoSite(page);
    const toggle = page.locator("[data-menu-toggle]");
    const nav = page.locator("#site-menu");
    const body = page.locator("body");

    await expect(toggle).toBeVisible();
    await expect(nav).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(toggle).toHaveAttribute("aria-label", "Close menu");
    await expect(toggle).toHaveAttribute("aria-controls", "site-menu");
    await expect(body).toHaveClass(/menu-open/);
    await expect(nav).toBeVisible();
    await expect(page.locator("main")).toHaveAttribute("inert", "");
    await expect(page.locator("footer")).toHaveAttribute("inert", "");
    await expect(nav.locator('a[href="#portfolio"]')).toBeFocused();
    await expect(nav.locator('a[href="#packages"]')).toBeVisible();
    await expect(nav.locator('a[href="#packages"]')).toContainText("Packages");

    // Tab focus cycles between the first link and the toggle.
    await page.keyboard.press("Shift+Tab");
    await expect(toggle).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(nav.locator('a[href="#portfolio"]')).toBeFocused();

    // Escape closes and restores focus to the toggle.
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveAttribute("aria-label", "Open menu");
    await expect(toggle).toBeFocused();
    await expect(body).not.toHaveClass(/menu-open/);
    await expect(page.locator("main")).not.toHaveAttribute("inert", "");
    await expect(page.locator("footer")).not.toHaveAttribute("inert", "");

    // Scrim click closes.
    await toggle.click();
    await page.locator("[data-menu-close]").click({ position: { x: 8, y: 200 } });
    await expect(body).not.toHaveClass(/menu-open/);

    // Following a link closes the drawer and performs the hash navigation.
    await toggle.click();
    await nav.locator('a[href="#contact"]').first().click();
    await expect(body).not.toHaveClass(/menu-open/);
    await expect(page).toHaveURL(/#contact$/);
  });

  test("closes and restores the page when the viewport grows to desktop", async ({ page }) => {
    await gotoSite(page);
    await page.locator("[data-menu-toggle]").click();
    await expect(page.locator("body")).toHaveClass(/menu-open/);

    await page.setViewportSize({ width: 1024, height: 800 });

    await expect(page.locator("body")).not.toHaveClass(/menu-open/);
    await expect(page.locator("main")).not.toHaveAttribute("inert", "");
    await expect(page.locator("[data-menu-toggle]")).toBeHidden();
    await expect(page.locator("#site-menu")).toBeVisible();
    await expect(page.locator("#site-menu")).toHaveCSS("position", "static");
  });

  test("fits at 320px without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await gotoSite(page);

    const overflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(await overflow()).toBe(0);
    await expect(page.locator("#packages .package-card")).toHaveCount(11);
    await expect(page.locator(".package-order").first()).toBeVisible();

    await page.locator("[data-menu-toggle]").click();
    await expect(page.locator("#site-menu")).toBeVisible();
    expect(await overflow()).toBe(0);
  });
});

test.describe("no-JavaScript fallback", () => {
  test.use({ javaScriptEnabled: false });

  test("nav stays inline, toggle hidden and content remains readable", async ({ page }) => {
    await stubRemoteFonts(page);
    await page.goto(SITE_URL);
    await expect(page.locator("#site-menu")).toBeVisible();
    await expect(page.locator("[data-menu-toggle]")).toBeHidden();
    await expect(page.locator(".reveal").first()).toBeVisible();
    await expect(page.locator("#packages .package-card")).toHaveCount(11);
    await expect(page.locator(".package-order").first()).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/23278194890\?text=/
    );
    await page.locator('#site-menu a[href="#packages"]').click();
    await expect(page).toHaveURL(/#packages$/);
    await page.locator('#site-menu a[href="#services"]').click();
    await expect(page).toHaveURL(/#services$/);
  });
});
