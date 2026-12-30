import { defineConfig } from "@playwright/test";

/**
 * Playwright config — runs against the installed Google Chrome (`channel`)
 * so `npm install` stays lightweight and tests work over file:// URLs.
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  // Each test loads the full image-heavy page; cap concurrency so modest
  // machines and 2-core CI runners stay responsive, and allow extra time.
  workers: 2,
  timeout: 60_000,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    browserName: "chromium",
    channel: "chrome",
    headless: true,
    viewport: { width: 1280, height: 800 },
    trace: "retain-on-failure",
  },
});
