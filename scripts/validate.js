#!/usr/bin/env node
/**
 * scripts/validate.js — zero-dependency static checks for the site
 * --------------------------------------------------------------------------
 * Catches the class of mistakes linters do not cover on a no-build static
 * site:
 *   • broken local href/src/srcset/@import references
 *   • duplicate element IDs
 *   • <img> tags missing alt, width or height
 *   • external target="_blank" links missing rel="noopener"
 *   • image weight budgets (keeps the landing page fast by default)
 *
 * Run with: npm run validate
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HTML_FILE = path.join(ROOT, "index.html");
const ERRORS = [];

const fail = (message) => ERRORS.push(message);
const rel = (file) => path.relative(ROOT, file);

const isExternal = (value) =>
  /^(?:[a-z]+:)?\/\//i.test(value) || /^(?:#|mailto:|tel:|data:|javascript:)/i.test(value);

const stripQueryHash = (value) => value.split(/[?#]/)[0];

/** Verify a path referenced from HTML/CSS exists on disk. */
function checkAsset(value, source) {
  if (!value || isExternal(value)) return;
  const clean = stripQueryHash(decodeURIComponent(value.trim()));
  if (!clean) return;
  const resolved =
    source.type === "css" ? path.resolve(source.file, "..", clean) : path.resolve(ROOT, clean);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    fail(`${rel(source.file)} → missing asset "${value}"`);
  }
}

// ---------- HTML checks ----------
const html = fs.readFileSync(HTML_FILE, "utf8");
const htmlSource = { type: "html", file: HTML_FILE };

// href/src attributes
for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
  checkAsset(match[1], htmlSource);
}

// srcset candidates (`url 640w, url 1200w`)
for (const match of html.matchAll(/\bsrcset="([^"]+)"/g)) {
  const candidates = match[1]
    .split(",")
    .map((part) => part.trim().split(/\s+/))
    .filter((parts) => parts[0]);
  for (const [url] of candidates) checkAsset(url, htmlSource);
}

// duplicate IDs
const ids = new Map();
for (const match of html.matchAll(/\sid="([^"]+)"/g)) {
  ids.set(match[1], (ids.get(match[1]) || 0) + 1);
}
for (const [id, count] of ids) {
  if (count > 1) fail(`index.html → duplicate id="${id}" (${count} occurrences)`);
}

// images: alt + intrinsic dimensions (prevents CLS)
for (const match of html.matchAll(/<img\b[^>]*>/g)) {
  const tag = match[0];
  const snippet = tag.replace(/\s+/g, " ").slice(0, 70);
  if (!/\salt="/.test(tag)) fail(`index.html → <img> missing alt (${snippet}…)`);
  if (!/\swidth="/.test(tag) || !/\sheight="/.test(tag)) {
    fail(`index.html → <img> missing width/height (${snippet}…)`);
  }
}

// external new-tab links need noopener
for (const match of html.matchAll(/<a\b[^>]*>/g)) {
  const tag = match[0];
  if (!/\starget="_blank"/.test(tag)) continue;
  if (!/\srel="[^"]*noopener/.test(tag)) {
    fail(
      `index.html → target="_blank" link without rel="noopener" (${tag.replace(/\s+/g, " ").slice(0, 70)}…)`
    );
  }
}

// ---------- CSS checks ----------
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

for (const file of walk(path.join(ROOT, "assets/css")).filter((f) => f.endsWith(".css"))) {
  const css = fs.readFileSync(file, "utf8");
  for (const match of css.matchAll(/@import\s+url\(["']?([^"')]+)["']?\)/g)) {
    checkAsset(match[1], { type: "css", file });
  }
  for (const match of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    if (match[1].startsWith("data:")) continue;
    checkAsset(match[1], { type: "css", file });
  }
}

// ---------- Image weight budgets ----------
const MAX_IMAGE_BYTES = 1024 * 1024; // 1 MB per image
const MAX_TOTAL_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB total site images
const imageFiles = walk(path.join(ROOT, "assets/images")).filter((f) =>
  /\.(?:jpe?g|png)$/i.test(f)
);
let totalImageBytes = 0;
for (const file of imageFiles) {
  const { size } = fs.statSync(file);
  totalImageBytes += size;
  if (size > MAX_IMAGE_BYTES) {
    fail(`${rel(file)} → ${(size / 1024 / 1024).toFixed(2)} MB exceeds 1 MB image budget`);
  }
}
if (totalImageBytes > MAX_TOTAL_IMAGE_BYTES) {
  fail(
    `assets/images → total ${(totalImageBytes / 1024 / 1024).toFixed(2)} MB exceeds 4 MB budget`
  );
}

// ---------- Report ----------
if (ERRORS.length) {
  console.error(`Validation failed with ${ERRORS.length} problem(s):\n`);
  for (const error of ERRORS) console.error(`  ✗ ${error}`);
  process.exit(1);
}

console.log(
  `Validation passed — ${imageFiles.length} images, ${(totalImageBytes / 1024 / 1024).toFixed(2)} MB total.`
);
