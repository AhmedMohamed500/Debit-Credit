import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import sharp from "sharp";

const reference = process.env.LANDING_OWNER_REFERENCE;
assert(reference, "Set LANDING_OWNER_REFERENCE to the untouched owner attachment");
const output = process.env.LANDING_COMPARISON_DIR ?? "artifacts/owner-landing/comparisons";
const beforeRevision = "7ad2a857501f3b8a8ad6f7399e39110bdea2c361";
const base = process.env.LANDING_QA_URL ?? "https://debit-credit-accounting-reality.vercel.app";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE ?? "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const sections = [
  ["header", ".ol-header", 0, 51],
  ["hero", ".ol-hero", 51, 282],
  ["city", ".ol-topics", 333, 129],
  ["comparison", ".ol-comparison", 462, 154],
  ["audience", ".ol-audience", 616, 162],
  ["features", ".ol-features", 778, 417],
  ["cta", ".ol-closing", 1195, 116],
];
try {
  const page = await browser.newPage({ viewport: { width: 1199, height: 941 } });
  assert.equal((await page.goto(base + "/landing/ar/"))?.status(), 200);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(async (image) => {
      image.loading = "eager";
      await image.decode();
    }));
  });
  const before = await fetch(`https://raw.githubusercontent.com/AhmedMohamed500/Debit-Credit/${beforeRevision}/docs/owner-approved-landing-evidence/landing-ar-1199.webp`);
  assert(before.ok);
  const old = Buffer.from(await before.arrayBuffer());
  const current = await page.screenshot({ animations: "disabled", fullPage: true });
  const bounds = [0, 60, 383, 520, 714, 892, 1284, 1368];
  const column = 560;
  for (const [index, [name, selector, top, height]] of sections.entries()) {
    const owner = await sharp(reference).extract({ left: 0, top, width: 1199, height }).resize(column).toBuffer();
    const earlier = await sharp(old).extract({ left: 0, top: bounds[index], width: 1199, height: bounds[index + 1] - bounds[index] }).resize(column).toBuffer();
    const region = await page.locator(selector).boundingBox();
    assert(region, selector);
    const sectionTitleBleed = ["comparison", "features"].includes(name) ? 22 : 0;
    const y = Math.max(0, Math.floor(region.y) - sectionTitleBleed);
    const after = await sharp(current).extract({ left: 0, top: y, width: 1199, height: Math.ceil(region.y + region.height) - y }).resize(column).toBuffer();
    const canvasHeight = Math.max(...await Promise.all([owner, earlier, after].map(async (image) => (await sharp(image).metadata()).height)));
    await sharp({ create: { width: 3 * column + 20, height: canvasHeight, channels: 3, background: "#071c36" } })
      .composite([owner, earlier, after].map((input, i) => ({ input, top: 0, left: i * (column + 10) })))
      .webp({ quality: 88 }).toFile(`${output}/${name}.webp`);
  }
} finally {
  await browser.close();
}
