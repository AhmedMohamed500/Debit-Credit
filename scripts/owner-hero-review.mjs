import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const base = process.env.HERO_QA_URL ?? "http://127.0.0.1:3157";
const reference = process.env.LANDING_OWNER_REFERENCE;
assert(reference, "Set LANDING_OWNER_REFERENCE to the original owner image");
const output = process.env.HERO_QA_OUTPUT ?? "artifacts/owner-hero-review";
await mkdir(output, { recursive: true });
const original = await sharp(reference)
  .extract({ left: 0, top: 0, width: 1199, height: 462 })
  .png().toBuffer();

const browser = await chromium.launch({
  executablePath: process.env.CHROME_EXECUTABLE ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const measurements = [];
try {
  for (const [width, height] of [[1440, 900], [1920, 1080], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto(base + "/ar");
    assert.equal(response?.status(), 200);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.querySelectorAll(".ol-hero img")].map(async (image) => {
        image.loading = "eager";
        await image.decode();
      }));
    });
    const layout = await page.evaluate(() => {
      function rect(selector) {
        const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect();
        return { x, y, width, height };
      }
      return {
        width: innerWidth, pageWidth: document.documentElement.scrollWidth,
        header: rect(".ol-header"), hero: rect(".ol-hero"), headline: rect("#ol-title"),
        studio: rect(".ol-studio"), topics: rect(".ol-topics"), ranking: rect(".ol-rank"),
        shortcuts: rect(".ol-highlights"), match: rect(".ol-match"),
      };
    });
    assert(layout.pageWidth <= width, JSON.stringify(layout));
    assert(Math.abs(layout.hero.width - layout.header.width) < 1, JSON.stringify(layout));
    assert.equal(await page.locator(".ol-hero .ol-topics > :is(a,div)").count(), 7);
    assert.equal(await page.locator(".ol-hero .ol-topics > div a").count(), 0);
    assert.equal(await page.locator(".ol-rank li").count(), 5);
    assert.match(await page.locator(".ol-rank p").innerText(), /نموذج توضيحي/);
    assert.match(await page.locator(".ol-start").getAttribute("href"), /mission=business-world/);
    assert.equal(await page.locator(".ol-match").getAttribute("href"), "/ar/competition");
    assert.deepEqual(errors, []);
    const screenshot = await page.screenshot({ animations: "disabled" });
    const key = `${width}x${height}`;
    await writeFile(join(output, `hero-${key}.png`), screenshot);
    const visible = Math.min(height, Math.ceil(layout.hero.y + layout.hero.height));
    const updated = await sharp(screenshot).extract({ left: 0, top: 0, width, height: visible }).toBuffer();
    const comparisonWidth = width === 390 ? 585 : 960;
    const referenceColumn = await sharp(original).resize(comparisonWidth).toBuffer();
    const renderedColumn = await sharp(updated).resize(comparisonWidth, undefined, { withoutEnlargement: width === 390 }).toBuffer();
    const comparisonHeight = Math.max(...await Promise.all([referenceColumn, renderedColumn].map(async (image) => (await sharp(image).metadata()).height)));
    await sharp({ create: { width: comparisonWidth + (width === 390 ? 390 : comparisonWidth) + 14, height: comparisonHeight, channels: 3, background: "#071c36" } })
      .composite([{ input: referenceColumn, left: 0, top: 0 }, { input: renderedColumn, left: comparisonWidth + 14, top: 0 }])
      .png().toFile(join(output, `comparison-${key}.png`));
    if (width === 390) {
      await page.locator(".ol-menu summary").focus();
      await page.keyboard.press("Enter");
      assert.equal(await page.locator(".ol-menu").getAttribute("open"), "");
      await page.locator(".ol-menu a[href='#tracks']").click();
      await page.waitForURL(/#tracks$/);
    }
    await page.locator(".ol-language").click();
    await page.waitForURL("**/en");
    assert.equal(await page.locator(".owner-landing").getAttribute("dir"), "ltr");
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `English overflow at ${width}px`);
    measurements.push({ ...layout, height });
    await page.close();
    console.log(`PASS ${key}`);
  }
  await writeFile(join(output, "measurements.json"), JSON.stringify(measurements, null, 2) + "\n");
} finally {
  await browser.close();
}
