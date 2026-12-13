import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const base = process.env.CONSOLIDATION_QA_URL ?? "http://127.0.0.1:3126";
const output = process.env.CONSOLIDATION_QA_OUTPUT ?? "artifacts/consolidation-browser";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const context = await browser.newContext();
const page = await context.newPage();
const errors = [];
const evidence = [];
page.setDefaultTimeout(30000);
page.setDefaultNavigationTimeout(90000);
page.on("pageerror", (error) => errors.push(error.message));
const check = (label, value) => {
  assert.ok(value, label);
  evidence.push(label);
  console.log("PASS", label);
};
async function open(path) {
  const response = await page.goto(base + path, { waitUntil: "domcontentloaded" });
  if (response) assert.ok(response.ok(), `${path} HTTP ${response.status()}`);
  await page.locator(".dc-shell").waitFor();
  await page.waitForFunction(() => !document.querySelector(".cloud-state, .career-loading, .office-loading"));
}
const screenshots = [
  ["landing", ""], ["dashboard", "/game"], ["journey", "/journey"],
  ["mission", "/bootcamp?mission=business-world&practice=free"],
  ["student-desk", "/game/student?focus=document-control&practice=free"],
  ["account-city", "/account-guide"], ["academy", "/academy"],
  ["decision-lab", "/academy#decision-lab"], ["lifecycle", "/academy#account-lifecycle"],
  ["excel", "/bootcamp/excel-foundations"], ["competition", "/competition"],
  ["leaderboard-guest", "/competition?view=leaderboard"], ["results", "/competition?view=results"],
  ["career", "/career-profile"], ["cv", "/career-profile/cv"], ["employer", "/employers/demo"],
];
try {
  await page.setViewportSize({ width: 1440, height: 980 });
  await open("/en");
  await page.locator(".lf-hero .lf-gold").click();
  await page.waitForURL("**/en/bootcamp?mission=business-world&practice=free");
  await page.getByRole("button", { name: "Move the money" }).click();
  await page.getByRole("button", { name: "I saw the movement · continue" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Cash", exact: true }).click();
  await page.getByRole("button", { name: "Check affected accounts" }).click();
  await page.locator(".fdn-error").waitFor();
  await page.getByRole("button", { name: "Capital", exact: true }).click();
  await page.getByRole("button", { name: "Check affected accounts" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.locator(".fdn-mission-done .fdn-primary").click();
  await page.waitForURL("**/en/bootcamp?mission=transaction-radar&practice=free");
  check("Direct first mission, invalid answer, feedback, correct answer, exact next mission", true);
  await open("/en/game");
  await page.locator('.ag-dashboard-current[data-current-mission="transaction-radar"]').waitFor();
  check("Returning guest resumes mission 2", await page.locator(".ag-dashboard-hero .ag-gold").getAttribute("href") === "/en/bootcamp?mission=transaction-radar&practice=free");
  await page.reload();
  await page.locator('.ag-dashboard-current[data-current-mission="transaction-radar"]').waitFor();
  check("Guest progress survives reload", true);

  await open("/en/game/student?focus=journal-capital&practice=free");
  const guide = page.getByRole("link", { name: "Account guide", exact: true });
  check("Account City opens as a reference in a separate tab", await guide.getAttribute("target") === "_blank");
  const popup = await context.newPage();
  await popup.goto(base + await guide.getAttribute("href"), { waitUntil: "domcontentloaded" });
  const back = popup.getByRole("link", { name: "Return to the activity" });
  check("Account City preserves the exact origin and practice mode", await back.getAttribute("href") === "/en/game/student?focus=journal-capital&practice=free");
  await popup.close();
  check("Mission stays open while consulting the guide", page.url().endsWith("focus=journal-capital&practice=free"));

  await open("/en/bootcamp?mission=transaction-radar&practice=free");
  await page.getByRole("link", { name: "التحويل إلى العربية" }).click();
  await page.waitForURL("**/ar/bootcamp?mission=transaction-radar&practice=free");
  check("Language switch preserves the active mission", true);
  await open("/ar/academy#decision-lab");
  await page.getByRole("link", { name: "Switch to English" }).click();
  await page.waitForURL("**/en/academy#decision-lab");
  check("Language switch preserves the Academy anchor", true);

  for (const [oldPath, current] of [
    ["/academy/account-guide?account=1100", "/account-guide?account=1100"],
    ["/companies", "/employers"], ["/learn", "/journey"], ["/learning-map", "/journey"],
    ["/missions", "/journey"], ["/arena/missions", "/journey"],
    ["/journal-entry", "/journal"], ["/game/bank", "/game/bank-reconciliation"],
    ["/practice", "/academy"], ["/academy/practice", "/academy"],
    ["/leaderboard", "/competition?view=leaderboard"],
    ["/arena/leaderboard", "/competition?view=leaderboard"],
    ["/arena/career", "/career-profile"],
  ]) {
    await open("/en" + oldPath);
    await page.waitForURL(base + "/en" + current);
    check(`Legacy ${oldPath} reaches ${current}`, page.url() === base + "/en" + current);
  }

  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    for (const locale of ["ar", "en"]) {
      for (const [name, route] of screenshots) {
        await page.setViewportSize({ width: 1440, height: 960 });
        await open(`/${locale}${route}`);
        await page.locator("h1").first().waitFor();
        if (name === "mission") await page.locator(".fdn-mission").waitFor();
        if (name === "student-desk") await page.locator("#student-current-task").waitFor();
        if (route.includes("#")) await page.locator(route.slice(route.indexOf("#"))).scrollIntoViewIfNeeded();
        if (colorScheme === "dark") {
          const dark = page.locator(".platform-utilities [title='dark']");
          if (await dark.count()) await dark.click();
        }
        const widths = colorScheme === "light" ? [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920] : [390, 1440];
        for (const width of widths) {
          await page.setViewportSize({ width, height: 960 });
          await page.evaluate(() => document.fonts.ready);
          check(`${locale} ${colorScheme} ${name} ${width}px`, await page.evaluate((ar) => (
            getComputedStyle(document.querySelector(".dc-shell")).direction === (ar ? "rtl" : "ltr") &&
            document.documentElement.scrollWidth <= window.innerWidth + 2
          ), locale === "ar"));
          if (colorScheme === "light" && [390,1440].includes(width))
            await page.screenshot({ path: `${output}/${locale}-${name}-${width}.png`, animations: "disabled" });
        }
      }
    }
  }
  await open("/ar/game");
  await page.setViewportSize({ width: 320, height: 780 });
  await page.getByRole("button", { name: "القائمة", exact: true }).click();
  const nav = page.getByRole("navigation", { name: "التنقل الرئيسي", exact: true });
  check("Mobile menu contains five destinations", await nav.getByRole("link").count() === 5);
  await page.screenshot({ path: `${output}/ar-mobile-navigation-320.png`, animations: "disabled" });
  await page.getByRole("button", { name: "إغلاق", exact: true }).press("Escape");
  await page.getByRole("button", { name: "القائمة", exact: true }).waitFor();
  check("Escape closes the mobile menu and restores focus", await page.getByRole("button", { name: "القائمة", exact: true }).evaluate((button) => document.activeElement === button));
  check("No page errors", errors.length === 0);
} finally {
  await writeFile(`${output}/results.json`, JSON.stringify({ checks: evidence.length, evidence, errors }, null, 2));
  await browser.close();
}
