import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import sharp from "sharp";

const base = process.env.REALITY_QA_URL ?? "http://127.0.0.1:3154";
const standalone = process.env.REALITY_QA_STANDALONE === "1";
const shots = process.env.REALITY_QA_SCREENSHOTS;
if (shots) await mkdir(shots, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE ?? "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const events = [
  ["capital", "1110", "3100", 100000, 0],
  ["receive", "1200", "2100", 15000, 15000],
  ["pay", "2100", "1110", 5000, 10000],
  ["advance", "1110", "2123", 6000, 6000],
  ["complete", "2123", "4200", 3000, 3000],
];
const checks = [];
const errors = [];
const sceneAssets = ["office", "warehouse", "bank", "treasury", "billing"];

async function waitForScene(page, asset) {
  await page.locator(`.reality-scene[data-art="${asset}"]`).waitFor();
  await page.evaluate(async (name) => {
    const image = new Image();
    image.src = "/final-gaming/" + name + ".webp";
    await image.decode();
  }, asset);
}

async function open(page, locale) {
  const root = page.locator(".reality");
  const response = await page.goto(`${base}/${locale}/bootcamp/accounting-reality${standalone ? "/" : ""}`);
  assert.equal(response?.status(), 200);
  await root.and(page.locator('[aria-busy="false"]')).waitFor();
  assert.equal(await root.evaluate((element) => getComputedStyle(element).direction), locale === "ar" ? "rtl" : "ltr");
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

async function screenshot(page, name) {
  if (!shots) return;
  await page.evaluate(() => document.fonts.ready);
  await sharp(await page.screenshot({ fullPage: true, animations: "disabled" })).webp({ quality: 83 }).toFile(`${shots}/${name}.webp`);
}

async function enter(page, debit, credit, amount, prediction, creditAmount = amount) {
  await page.locator('select[name="debit"]').selectOption(debit);
  await page.locator('select[name="credit"]').selectOption(credit);
  await page.locator('input[name="debitAmount"]').fill(String(amount));
  await page.locator('input[name="creditAmount"]').fill(String(creditAmount));
  await page.locator('input[name="prediction"]').fill(String(prediction));
  await page.locator('.reality-form button[type="submit"]').click();
}

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  desktop.on("pageerror", (error) => errors.push(error.message));
  if (standalone) {
    for (const [path, locale] of [["/", "ar"], ["/ar", "ar"], ["/ar/", "ar"], ["/en", "en"], ["/en/", "en"]]) {
      const response = await desktop.request.get(base + path, { maxRedirects: 0 });
      assert.equal(response.status(), 307, path);
      assert.equal(response.headers().location, `https://debit-credit-nine.vercel.app/${locale}`);
    }
    checks.push("Public root and both language roots route to the official landing page");
  }
  if (!standalone) {
    await desktop.goto(base + "/ar/bootcamp?mission=business-world&practice=free");
    await desktop.getByRole("link", { name: "جرّب واقع المحاسبة · تدريب اختياري" }).click();
    await desktop.waitForURL(/bootcamp\/accounting-reality/);
    checks.push("Optional link from the existing foundations mission");
  }
  await open(desktop, "ar");
  await waitForScene(desktop, "office");
  await screenshot(desktop, "00-initial-ar-desktop");
  for (const [index, [id]] of events.entries()) {
    const region = desktop.locator(`[data-event="${id}"]`);
    await waitForScene(desktop, sceneAssets[index]);
    const initial = region.locator(".reality-primary");
    if (index === 0) {
      await initial.focus();
      await desktop.keyboard.press("Enter");
      await desktop.reload();
    } else {
      await initial.click();
    }
    await region.locator(".reality-document").waitFor();
    await region.locator(".reality-primary").click();
    await desktop.locator(`.reality[data-posted="${index + 1}"]`).waitFor();
    assert.equal(await region.locator("table tbody tr").count(), 2);
    await screenshot(desktop, `0${index + 1}-${id}-ar-desktop`);
    await region.locator(".reality-primary").click();
  }
  await desktop.locator(".reality-finish").waitFor();
  await desktop.locator("[data-books] > summary").click();
  await desktop.getByText("الأستاذ وميزان المراجعة", { exact: true }).click();
  await desktop.getByText("قائمة الدخل والمركز المالي", { exact: true }).click();
  assert.match(await desktop.locator(".reality-equation").innerText(), /116,000 = 13,000 \+ 103,000/);
  for (const amount of ["101,000", "15,000", "10,000", "3,000", "100,000"]) {
    assert((await desktop.locator("[data-books]").innerText()).includes(amount));
  }
  await screenshot(desktop, "06-final-ar-desktop");
  checks.push("Arabic desktop: keyboard activation, reload, all five guided events, ledger, trial balance and final statements");

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  mobile.on("pageerror", (error) => errors.push(error.message));
  await open(mobile, "en");
  await waitForScene(mobile, "office");
  await mobile.getByRole("button", { name: "Independent", exact: true }).tap();
  for (const [index, [id, debit, credit, amount, prediction]] of events.entries()) {
    const region = mobile.locator(`[data-event="${id}"]`);
    await region.locator(".reality-primary").tap();
    await region.locator(".reality-document").waitFor();
    assert.equal(await region.locator("table").count(), 0);
    if (index === 0) {
      await enter(mobile, debit, credit, amount, prediction, amount - 1);
      await mobile.getByText(/Debit and credit totals differ/).waitFor();
      await enter(mobile, debit, "4200", amount, prediction);
      await mobile.getByText("Hypothetical balances only").waitFor();
      assert.match(await mobile.locator(".reality-feedback").innerText(), /100,000 EGP/);
      assert.equal(await mobile.locator(".reality").getAttribute("data-posted"), "0");
      await screenshot(mobile, "07-error-en-mobile");
    }
    await enter(mobile, debit, credit, amount, prediction + 1);
    await mobile.getByText(/entry is still pending/).waitFor();
    await enter(mobile, debit, credit, amount, prediction);
    await mobile.locator(`.reality[data-posted="${index + 1}"]`).waitFor();
    await region.locator(".reality-primary").tap();
  }
  await mobile.locator(".reality-finish").waitFor();
  await screenshot(mobile, "08-final-en-mobile");
  await mobile.getByRole("link", { name: "العربية" }).tap();
  await mobile.locator('.reality[data-mode="independent"][data-posted="5"]').waitFor();
  await mobile.evaluate(() => localStorage.setItem("debit-credit-guest-student-v1", "other-progress"));
  await mobile.getByRole("button", { name: "إعادة التدريب" }).tap();
  await mobile.getByRole("button", { name: "ابدأ الوضع من جديد" }).tap();
  await mobile.locator('.reality[data-mode="independent"][data-posted="0"]').waitFor();
  assert.equal(await mobile.evaluate(() => localStorage.getItem("debit-credit-guest-student-v1")), "other-progress");
  assert(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  checks.push("English mobile: independent journals, unbalanced/incorrect entries, hypothetical profit, predictions, all five accepted events, language persistence and scoped reset");

  const small = await browser.newPage({ viewport: { width: 320, height: 710 } });
  await open(small, "ar");
  await small.getByRole("button", { name: "تدريب مستقل" }).click();
  await small.locator(".reality-primary").click();
  await small.locator(".reality-form").waitFor();
  assert(await small.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  checks.push("320px Arabic independent form fits the viewport");
  assert.deepEqual(errors, []);
  if (shots) await writeFile(`${shots}/${standalone ? "hosted" : "integrated"}-browser-results.json`, JSON.stringify({ checks, errors }, null, 2) + "\n");
  for (const check of checks) console.log("PASS " + check);
} finally {
  await browser.close();
}
