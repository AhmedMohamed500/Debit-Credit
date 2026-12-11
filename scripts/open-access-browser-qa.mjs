import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const base = "http://127.0.0.1:3126";
const output = "artifacts/season-open-access";
const evidence = [];
const errors = [];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const check = (name, value) => {
  assert.ok(value, name);
  evidence.push(name);
  console.log("PASS", name);
};
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  const routes = [
    "journey", "bootcamp", "game/student", "bootcamp/financial-statements", "game/first-shift",
    "game/bank-reconciliation", "account-guide", "academy", "campaign", "detective", "money-flow",
    "arena", "competition", "bootcamp/excel-foundations", "career-league/placement",
    "career-league/promotion", "career-league/corporate-bridge", "career-profile",
    "career-profile/skills", "career-profile/cv", "employers/demo",
  ];
  for (const locale of process.argv.includes("--flows-only") ? [] : ["ar", "en"]) {
    for (const route of routes) {
      const response = await page.goto(`${base}/${locale}/${route}`);
      check(`${locale} guest can open ${route}`, response?.ok() && new URL(page.url()).pathname === `/${locale}/${route}`);
    }
    for (const width of [320, 390, 430, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${base}/${locale}`);
      await page.locator(".lf-hero .lf-gold").click();
      await page.locator("[data-guest-journey]").waitFor();
      check(`${locale} guest journey at ${width}px`,
        await page.evaluate((rtl) =>
          getComputedStyle(document.querySelector(".dc-shell")).direction === (rtl ? "rtl" : "ltr") &&
          document.documentElement.scrollWidth <= innerWidth + 1, locale === "ar"));
      if ([390, 1440].includes(width))
        await page.screenshot({ path: path.join(output, `journey-${locale}-${width}.png`), fullPage: true });
    }
  }
  await page.goto(base + "/en/game/student?focus=ledger-cash&practice=free");
  await page.getByText("Post the cash ledger").waitFor();
  const answer = page.locator('input[name="amount"]');
  const submit = page.locator("#student-current-task form button[type=submit]");
  for (let index = 0; index < 3; index++) {
    await answer.fill(String(index + 1));
    await submit.click();
    await page.getByText(/Not accepted yet/).waitFor();
  }
  await answer.fill("84000");
  await submit.click();
  await page.getByText("Correct. Guest practice completed.").waitFor();
  await page.reload();
  await page.getByText(/1 \/ 11 practice tasks/).waitFor();
  check("Guest ledger practice retries and survives reload", true);

  await page.goto(base + "/en/account-guide");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.locator(".ac-search input").fill("1100");
  await page.locator(".ac-search button").filter({ hasText: "1100" }).first().click();
  await page.getByText("Practice this account", { exact: true }).click();
  const pilot = page.getByRole("region", { name: "Account practice" });
  await pilot.getByLabel("Debit", { exact: true }).selectOption("1100");
  await pilot.getByLabel("Credit", { exact: true }).selectOption("1120");
  await pilot.getByLabel("Amount (EGP)", { exact: true }).fill("10000");
  await pilot.getByRole("button", { name: "Check the journal entry" }).click();
  await pilot.getByText("Correct. Follow the changes below.").waitFor();
  check("Account City search and cash entry run interactively", true);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.screenshot({ path: path.join(output, "city-en-390.png"), fullPage: true });

  await page.goto(base + "/en/bootcamp/excel-foundations");
  const save = page.getByRole("button", { name: "Save draft", exact: true });
  await save.click();
  await page.getByText("Progress saved in this browser.").waitFor();
  check("Excel guest writes its independent local draft", Boolean(await page.evaluate(() =>
    localStorage.getItem("debit-credit-guest-excel-v1"))));

  await page.goto(base + "/en/competition");
  await page.getByLabel("Choose a case").selectOption("bank-fee-adjustment");
  for (const item of await page.locator(".cloud-card details summary").all()) await item.click();
  await page.getByLabel("Debit", { exact: true }).selectOption("bank-charges");
  await page.getByLabel("Credit", { exact: true }).selectOption("bank");
  await page.getByLabel("Amount (EGP)").fill("250");
  await page.getByRole("button", { name: "Check my practice" }).click();
  await page.getByText("The entry is accurate.").waitFor();
  check("Competition grades local evidence and entry", true);

  await page.goto(base + "/en/employers/demo");
  await page.getByLabel("Accounting track").selectOption("treasury");
  await page.getByRole("button", { name: "Add to shortlist" }).click();
  await page.getByLabel("Shortlist only").check();
  await page.getByRole("button", { name: "Compare candidate" }).click();
  await page.getByRole("button", { name: "Simulate contact request" }).click();
  check("Employer filters, shortlist, comparison and simulated contact work", await page.getByText("Demo request recorded on this screen. No message was sent.").isVisible());

  await page.goto(base + "/en/career-profile/edit");
  await page.getByLabel("Full name", { exact: true }).fill("Rana Guest Example");
  await page.getByLabel("Email", { exact: true }).fill("rana@example.test");
  await page.goto(base + "/en/career-profile/cv");
  for (const [format, button] of [["pdf", "Download PDF"], ["docx", "Download Word"], ["txt", "Download plain text"]]) {
    const download = page.waitForEvent("download", { timeout: 15000 });
    await page.getByRole("button", { name: button, exact: true }).click();
    check(`Guest CV download .${format}`, (await download).suggestedFilename().endsWith(`.${format}`));
  }

  check("Cross-site PDF requests are rejected",
    (await context.request.post(base + "/api/v1/guest/cv/export", {
      headers: { origin: "http://untrusted.example" }, data: { format: "pdf" },
    })).status() === 403);
  check("Guest CV export rejects account identifiers",
    (await context.request.post(base + "/api/v1/guest/cv/export", {
      headers: { origin: base, "sec-fetch-site": "same-origin" }, data: {
        format: "pdf", header: ["Rana Guest Example"], sections: [], userId: "test-user",
      },
    })).status() === 400);
  check("Guest CV export rejects an excessive request body",
    (await context.request.post(base + "/api/v1/guest/cv/export", {
      headers: { origin: base, "sec-fetch-site": "same-origin" }, data: {
        format: "pdf", header: ["a".repeat(12001)], sections: [],
      },
    })).status() === 413);
  const privateCv = await context.request.get(base + "/api/v1/me/cv/export?format=pdf");
  check("Private CV is unavailable without an authenticated account", !privateCv.ok());
  check("No uncaught browser errors", errors.length === 0);
} finally {
  await writeFile(path.join(output, "results.json"), JSON.stringify({ evidence, errors }, null, 2));
  await browser.close();
}
