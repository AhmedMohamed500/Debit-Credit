import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const origin = process.env.LANDING_QA_URL ?? "http://127.0.0.1:3167";
const reference = process.env.LANDING_OWNER_REFERENCE;
const deviceScaleFactor = Number(process.env.LANDING_QA_DPR ?? 1);
const output = process.env.LANDING_QA_OUTPUT ?? "artifacts/approved-landing-review";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_EXECUTABLE ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const sections = {
  header: ".ol-header",
  hero: ".ol-hero",
  pillars: ".ol-pillars",
  purpose: ".ol-purpose, .ol-problems",
  practice: "#practice-preview",
  arena: "#arena-preview",
  competition: ".ol-versus",
  city: ".ol-city",
  career: ".ol-career",
  features: ".ol-capabilities",
  audiences: ".ol-audience-list",
  cost: ".ol-cost",
  faq: ".ol-faq",
  footer: ".ol-site-footer",
  cv: ".ol-cv",
  laptop: ".ol-laptop-screen",
  phone: ".ol-phone-screen",
  companies: ".ol-companies",
  closing: ".ol-closing",
};
await mkdir(output, { recursive: true });
try {
  for (const locale of ["ar", "en"]) {
    for (const [width, height] of [[1920,1080],[1440,900],[1280,900],[768,1024],[390,844],[360,800]]) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce", deviceScaleFactor });
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      assert.equal((await page.goto(origin + "/" + locale))?.status(), 200);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.querySelectorAll(".owner-landing img")].map(async (image) => {
          image.loading = "eager";
          await image.decode();
        }));
      });
      assert.equal(await page.locator(".owner-landing").getAttribute("dir"), locale === "ar" ? "rtl" : "ltr");
      const overflow = await page.evaluate(() => ({
        page: document.documentElement.scrollWidth,
        wide: [...document.querySelectorAll(".owner-landing :is(a,h1,h2,p,.ol-phone-screen,.ol-laptop-screen)")].filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 3).map(el => el.textContent?.trim().slice(0,60)),
      }));
      assert(overflow.page <= width && overflow.wide.length === 0, JSON.stringify(overflow));
      assert.equal(await page.evaluate(() => visualViewport?.scale), 1);
      assert.equal(await page.evaluate(() => devicePixelRatio), deviceScaleFactor);
      const anchors = await page.locator(".owner-landing a").evaluateAll(links => links.map(link => link.getAttribute("href")));
      for (const hash of anchors.filter(href => href.startsWith("#"))) assert(await page.locator(hash).count(), hash);
      assert.equal(await page.locator(".ol-district a").count(), 5);
      assert.equal(await page.locator(".ol-vat a").count(), 0);
      assert.equal(await page.locator(".ol-capability").count(), 6);
      assert.equal(await page.locator(".ol-phone-screen progress").count(), 2);
      assert.match(await page.locator(".ol-phone-screen").innerText(), /Sample[\s\S]*Portfolio[\s\S]*Achievements[\s\S]*PDF/);
      assert.equal(await page.locator(".ol-faq details").count(), 8);
      assert.deepEqual(errors, []);
      if (width === 390) {
        await page.locator(".ol-faq summary").first().focus();
        await page.keyboard.press("Enter");
        assert(await page.locator(".ol-faq details").first().getAttribute("open") !== null);
        await page.keyboard.press("Enter");
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      if (locale === "ar" && (deviceScaleFactor === 1 || [1440,390].includes(width))) {
        const file = join(output, (deviceScaleFactor > 1 ? "hidpi-viewport-ar-" : "landing-ar-") + width + ".webp");
        const png = await page.screenshot({ fullPage: deviceScaleFactor === 1, animations:"disabled" });
        await sharp(png).webp({quality:91}).toFile(file);
        if (deviceScaleFactor === 1 && [1440,768,390].includes(width)) {
          const screenshot = await sharp(png).metadata();
          await page.evaluate(() => window.scrollTo(0, 0));
          for (const [name,selector] of Object.entries(sections)) {
            const bounds = await page.locator(selector).evaluateAll(els => {
              const boxes = els.map(el => el.getBoundingClientRect());
              return {left:Math.floor(Math.min(...boxes.map(b => b.left))), top:Math.floor(Math.min(...boxes.map(b => b.top))),
                right:Math.ceil(Math.max(...boxes.map(b => b.right))), bottom:Math.ceil(Math.max(...boxes.map(b => b.bottom)))};
            });
            const left = Math.max(0, bounds.left * deviceScaleFactor);
            const top = Math.max(0, bounds.top * deviceScaleFactor);
            await sharp(png).extract({left, top, width:Math.min(bounds.right * deviceScaleFactor, screenshot.width)-left, height:Math.min(bounds.bottom * deviceScaleFactor,screenshot.height)-top})
              .webp({quality:89}).toFile(join(output,name + "-ar-" + width + ".webp"));
          }
          if (reference) {
            const left = await sharp(reference).resize({width:640}).toBuffer();
            const right = await sharp(png).resize({width:Math.min(width,640)}).toBuffer();
            const [a,b] = await Promise.all([sharp(left).metadata(),sharp(right).metadata()]);
            await sharp({create:{width:a.width+b.width+16,height:Math.max(a.height,b.height),channels:3,background:"#051b35"}})
              .composite([{input:left,left:0,top:0},{input:right,left:a.width+16,top:0}]).webp({quality:90})
              .toFile(join(output,"reference-comparison-" + width + ".webp"));
          }
        }
      }
      if (deviceScaleFactor > 1 && locale === "ar" && [1440,390].includes(width)) {
        for (const [name, selector] of Object.entries({header: ".ol-header", hero: ".ol-hero", city: ".ol-map", devices: ".ol-device-scene", employers: ".ol-employer-preview"})) {
          const target = page.locator(selector);
          await target.scrollIntoViewIfNeeded();
          const pixels = await target.screenshot({animations: "disabled"});
          await sharp(pixels).webp({quality:94}).toFile(join(output, "hidpi-" + name + "-ar-" + width + ".webp"));
        }
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      if (width === 390) {
        await page.locator(".ol-menu summary").focus();
        await page.keyboard.press("Enter");
        await page.locator('.ol-menu a[href="#tracks"]').click();
        assert(page.url().endsWith("#tracks"));
        await page.locator(".ol-language").click();
        assert(page.url().endsWith(locale === "ar" ? "/en" : "/ar"));
      }
      if (width === 1440) {
        const routes = [...new Set(anchors.filter(href => href.startsWith("/")))];
        await Promise.all(routes.map(async href => {
          const response = await page.request.get(origin + href, {maxRedirects:5});
          assert(response.status() < 400, href + " " + response.status());
        }));
      }
      console.log("PASS", locale, width, height);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
