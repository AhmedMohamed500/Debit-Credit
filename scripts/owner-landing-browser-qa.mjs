import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import sharp from "sharp";

const base = process.env.LANDING_QA_URL ?? "http://127.0.0.1:3155";
const standalone = process.env.LANDING_QA_STANDALONE === "1";
const screenshots = process.env.LANDING_QA_SCREENSHOTS;
const expectedRevision = process.env.LANDING_QA_REVISION;
const paths = (locale) => standalone ? `/landing/${locale}/` : `/${locale}`;
if (screenshots) await mkdir(screenshots, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_EXECUTABLE ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  for (const locale of ["ar", "en"]) {
    for (const [width, height] of [[320, 740], [390, 844], [768, 900], [1024, 900], [1199, 900], [1366, 768], [1440, 900], [1920, 1080]]) {
      const page = await browser.newPage({ viewport: { width, height } });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const response = await page.goto(base + paths(locale));
      assert.equal(response?.status(), 200);
      if (expectedRevision) {
        assert.equal(await page.locator("meta[name='landing-revision']").getAttribute("content"), expectedRevision);
      }
      assert.equal(await page.locator(".owner-landing").getAttribute("dir"), locale === "ar" ? "rtl" : "ltr");
      assert.equal(await page.locator(".ol-topics > :is(a,div)").count(), 7);
      assert.equal(await page.locator(".ol-rank li").count(), 5);
      assert.equal(await page.locator(".ol-feature-grid a").count(), 9);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Horizontal overflow in ${locale} at ${width}px`);
      if (width === 390) {
        await page.locator(".ol-menu summary").focus();
        await page.keyboard.press("Enter");
        assert.equal(await page.locator(".ol-menu").getAttribute("open"), "");
        await page.locator(".ol-menu a[href='#features']").click();
        await page.waitForURL(/#features$/);
        await page.locator(".ol-menu summary").click();
        assert.equal(await page.locator(".ol-menu").getAttribute("open"), null);
      }
      const internalTargets = await page.locator(".owner-landing a[href^='#']").evaluateAll((links) =>
        [...new Set(links.map((link) => link.getAttribute("href")))].every((hash) => document.querySelector(hash)));
      assert(internalTargets, "Every section link has a destination");
      if (screenshots) {
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.querySelectorAll(".owner-landing img")].map(async (img) => {
            img.loading = "eager";
            await img.decode();
          }));
          scrollTo(0, 0);
        });
        await sharp(await page.screenshot({ fullPage: true, animations: "disabled" })).webp({ quality: 88 })
          .toFile(`${screenshots}/landing-${locale}-${width}.webp`);
      }
      assert.deepEqual(errors, []);
      if (width === 1199) {
        const destinations = await page.locator(".owner-landing a[href]:not([href^='#'])").evaluateAll((links) => [...new Set(links.map((link) => link.href))]);
        for (const url of destinations) {
          const target = await page.request.get(url, { timeout: 20000 });
          assert(target.ok(), `${target.status()} ${url}`);
        }
        await page.locator(".ol-language").click();
        const other = locale === "ar" ? "en" : "ar";
        await page.waitForURL(base + paths(other));
        await page.locator(".ol-start").click();
        if (standalone) {
          await page.locator(".reality[aria-busy='false']").waitFor();
          assert.equal(new URL(page.url()).pathname, `/${other}/bootcamp/accounting-reality/`);
        } else {
          await page.waitForURL(/mission=business-world/);
          assert.equal(new URL(page.url()).searchParams.get("practice"), "free");
        }
      }
      await page.close();
      console.log(`PASS ${locale} ${width}px`);
    }
  }
  // Match desktop browser zoom's CSS viewport and pixels per CSS unit.
  for (const locale of ["ar", "en"]) {
    for (const zoom of [0.8, 1, 1.25]) {
      const width = Math.round(1440 / zoom);
      const height = Math.round(900 / zoom);
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: zoom });
      assert.equal((await page.goto(base + paths(locale)))?.status(), 200);
      await page.evaluate(() => document.fonts.ready);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Overflow at ${zoom * 100}% ${locale}`);
      assert(await page.locator(".ol-start").isVisible());
      if (screenshots) {
        await page.evaluate(async () => {
          await Promise.all([...document.querySelectorAll(".owner-landing img")].map(async (image) => {
            image.loading = "eager";
            await image.decode();
          }));
        });
        await sharp(await page.screenshot({ fullPage: true, animations: "disabled" })).webp({ quality: 83 })
          .toFile(`${screenshots}/zoom-${locale}-${zoom * 100}.webp`);
      }
      await page.close();
      console.log(`PASS ${locale} ${zoom * 100}% layout scale`);
    }
  }
} finally {
  await browser.close();
}
