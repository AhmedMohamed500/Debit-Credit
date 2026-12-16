import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const base = process.env.OPEN_ACCESS_QA_URL ?? "http://127.0.0.1:3126";
const output = process.env.OPEN_ACCESS_QA_OUTPUT ?? "artifacts/accounting-assurance-v2";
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
  let page = await context.newPage();
  page.setDefaultNavigationTimeout(60_000);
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
      await page.goto(`${base}/${locale}/${route}`, { waitUntil: "domcontentloaded" });
      await page.locator("main, .student-training-page, #main-content, h1").first().waitFor();
      check(`${locale} guest can open ${route}`, new URL(page.url()).pathname === `/${locale}/${route}`);
    }
    for (const width of [320, 390, 430, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${base}/${locale}`);
      await page.locator(".ol-highlights a[href$='/journey']").click();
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

  for (const [task, fields] of [
    ["journal-capital", { debit: "cash", credit: "capital", amount: 100000 }],
    ["trial-balance", { debitTotal: 127000, creditTotal: 127000 }],
  ]) {
    await page.goto(base + `/en/game/student?focus=${task}&practice=free`);
    for (const [field, value] of Object.entries(fields)) {
      const input = page.locator(`#student-current-task [name="${field}"]`);
      if (typeof value === "string") await input.selectOption(value);
      else await input.fill(String(value));
    }
    await page.locator("#student-current-task form button[type=submit]").click();
    await page.getByText("Correct. Guest practice completed.").waitFor();
    check(`Guest completes ${task}`, true);
  }
  await page.goto(base + "/en/bootcamp/financial-statements?mission=build-income-statement&practice=free");
  for (const [field, value] of Object.entries({
    revenue: 110000, costOfSales: 45000, grossProfit: 65000, operatingExpenses: 35000,
    operatingProfit: 30000, netProfit: 20000,
  })) {
    await page.locator(`[data-field="${field}"]`).fill(String(value));
  }
  await page.getByRole("button", { name: "Submit for grading" }).click();
  await page.getByText(/Accepted in guest practice/).waitFor();
  check("Guest builds an income statement and receives acceptance", true);

  await page.goto(base + "/en/account-guide");
  await page.getByRole("searchbox", { name: "Search the chart of accounts" }).fill("1100");
  await page.locator(".fg-catalog li button").filter({ hasText: "1100" }).first().click();
  await page.getByRole("button", { name: "03 Work as an accountant", exact: true }).click();
  const cash = page.locator('[data-simulation="1100"] .ag-case-file');
  await cash.getByText("Open the source file", { exact: true }).click();
  await cash.getByLabel("Accounting decision", { exact: true }).selectOption("post");
  await cash.getByLabel("Account 1", { exact: true }).selectOption("1100");
  await cash.getByLabel("Account 2", { exact: true }).selectOption("1120");
  await cash.locator('input[type="number"]').nth(0).fill("2000");
  await cash.locator('input[type="number"]').nth(1).fill("2000");
  await cash.getByRole("button", { name: "Check my decision and entry" }).click();
  await cash.getByLabel("Explain why").selectOption("supported");
  await cash.getByRole("button", { name: "Check my explanation" }).click();
  await page.locator('[data-simulation="1100"][data-posted="1"]').waitFor();
  check("Account City search and cash entry run interactively", true);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.screenshot({ path: path.join(output, "city-en-390.png"), fullPage: true });

  await page.goto(base + "/en/academy/journal-entry-masterclass/cash-credit-sales");
  check("Historical Academy lesson opens the existing Academy workbench", new URL(page.url()).pathname === "/en/academy");
  const lab = page.getByRole("region", { name: "Accounting decision lab" });
  await lab.getByText("Open the source file", { exact: true }).click();
  await lab.getByRole("combobox", { name: "Accounting decision" }).selectOption("post");
  const fieldset = lab.getByRole("group", { name: "Journal entry" });
  await fieldset.getByRole("button", { name: "Add a journal line" }).click();
  await fieldset.getByRole("button", { name: "Add a journal line" }).click();
  for (const [index, [account, side, amount]] of [
    ["1200", "debit", 20000], ["1151", "debit", 2400], ["2100", "credit", 18000], ["1110", "credit", 4400],
  ].entries()) {
    await fieldset.locator("select").nth(index * 2).selectOption(account);
    await fieldset.locator("select").nth(index * 2 + 1).selectOption(side);
    await fieldset.locator("input").nth(index).fill(String(amount));
  }
  await lab.getByRole("button", { name: "Check my decision and entry" }).click();
  await lab.getByText("The decision and entry match the evidence.").waitFor();
  await lab.locator("select").last().selectOption("supported");
  await lab.getByRole("button", { name: "Check my explanation" }).click();
  await lab.getByRole("table", { name: "Opening, movement and closing by account" }).waitFor();
  check("Compound inventory workbench calculates the closing bank balance", await lab.getByText(/20,600 Dr/).isVisible());
  await lab.locator("select").first().selectOption("unsupported-invoice");
  await lab.getByText("Open the source file", { exact: true }).click();
  await lab.getByRole("combobox", { name: "Accounting decision" }).selectOption("hold");
  await lab.getByRole("button", { name: "Check my decision and entry" }).click();
  await lab.getByText("The decision and entry match the evidence.").waitFor();
  await lab.locator("select").last().selectOption("supported");
  await lab.getByRole("button", { name: "Check my explanation" }).click();
  check("Independent holding decision counts toward varied local mastery", await lab.getByText(/Understood varied cases in local practice/).isVisible());
  await page.reload();
  await lab.getByText(/Understood varied cases in local practice/).waitFor();
  check("Varied local mastery survives a reload", true);

  for (const [locale, width] of [["ar", 390], ["en", 1440]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + `/${locale}/academy#decision-lab`);
    await page.locator("#decision-lab").scrollIntoViewIfNeeded();
    await page.locator("#decision-lab").screenshot({ path: path.join(output, `decision-lab-${locale}-${width}.png`) });
    check(`${locale} decision lab fits ${width}px`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }
  await page.goto(base + "/en/account-guide?account=2203");
  await page.locator('[data-treatment="held"]').getByText(/Treatment under review/).waitFor();
  check("Held city treatment retains a reachable account code", await page.locator('main[data-account="2203"] [data-treatment="held"]').isVisible());
  const downloadGuide = await context.request.get(base + "/docs/nature-of-accounts.md");
  const guide = await downloadGuide.text();
  check("Downloaded guide retains the held code and review status",
    guide.split("### 2203")[1].split("###")[0].includes("Treatment under review"));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + "/en/journey");
  await page.locator("#free-practice ol a").first().waitFor();
  const levelLinks = await page.locator("#free-practice ol a").evaluateAll((links) =>
    links.map((link) => ({ title: link.textContent.trim(), url: link.href })));
  assert.equal(levelLinks.length, 8);
  for (const { title, url } of levelLinks) {
    const response = await page.goto(url);
    check(`Guest level opens: ${title}`, response?.ok() && !new URL(page.url()).pathname.endsWith("/login"));
  }

  await page.goto(base + "/en/game/bank-reconciliation");
  for (const [statement, ledger] of [["BNK-301", "GL-108"], ["BNK-305", "GL-112"]]) {
    await page.getByRole("button", { name: new RegExp(statement) }).click();
    await page.getByRole("button", { name: new RegExp(ledger) }).click();
  }
  for (const [id, kind] of [["BNK-329", "book-adjustment"], ["BNK-330", "book-adjustment"], ["GL-130", "timing"], ["GL-131", "timing"]])
    await page.locator(".bank-classification").filter({ hasText: id }).locator("select").selectOption(kind);
  for (const [title, debit, credit] of [["Bank service charge", "bank-charges", "bank"], ["Direct customer deposit", "bank", "accounts-receivable"]]) {
    const row = page.locator(".bank-adjustments article").filter({ hasText: title });
    await row.locator("select").nth(0).selectOption(debit);
    await row.locator("select").nth(1).selectOption(credit);
  }
  await page.getByRole("button", { name: "Review reconciliation" }).click();
  await page.getByRole("heading", { name: "MISSION COMPLETE" }).waitFor();
  check("Guest matches evidence, posts adjustments and completes bank reconciliation", true);

  await page.close();
  page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(base + "/en/career-league/placement", { waitUntil: "domcontentloaded" });
  const nextCase = page.getByRole("button", { name: "Next case", exact: true });
  for (let index = 0; index < 9; index++) {
    await page.locator(".career-diagnostic-case").getByRole("button").first().click();
    if (index < 8) await nextCase.click();
  }
  await page.getByRole("button", { name: "Reveal my diagnostic" }).click();
  await page.locator(".career-report-banner").getByText(/100%/).waitFor();
  check("Guest completes the placement assessment", true);

  await page.goto(base + "/en/career-league/promotion");
  check("Promotion eligibility remains enforced for career progression",
    await page.getByRole("button", { name: "Complete First Shift first" }).isDisabled());
  const promotionRecords = () => page.evaluate(() => [
    localStorage.getItem("debit-credit-career-league-v1"),
    localStorage.getItem("debit-credit-skill-evidence-v1"),
  ]);
  const beforePractice = await promotionRecords();
  await page.goto(base + "/en/career-league/corporate-bridge?practice=free");
  await page.getByRole("link", { name: "Start file" }).first().click();
  await page.getByRole("button", { name: "Open assessment file" }).click();
  for (const evidenceButton of await page.locator(".evidence-rack button").all())
    await evidenceButton.click();
  await page.getByRole("button", { name: "Hold the difference and request supported correction" }).click();
  await page.getByRole("button", { name: "Record the supported receipt and reduce receivables" }).click();
  for (const [label, treatment] of [
    ["Deposit in transit", "bank-add"], ["Outstanding supplier cheques", "bank-subtract"],
    ["Bank service fee", "book-subtract"], ["Interest income", "book-add"],
    ["Customer transfer TRX-9017", "book-add"],
  ]) await page.getByLabel(label, { exact: true }).selectOption(treatment);
  await page.getByRole("button", { name: "Document items, prepare book entries, and submit for review" }).click();
  await page.getByRole("button", { name: "Submit assessment file" }).click();
  await page.getByText("Practice result only. You can try again.").waitFor();
  check("Guest completes Corporate Bridge promotion practice with a balanced reconciliation",
    await page.getByText(/8\/8 correct decisions · 100% score · reconciliation balanced/).isVisible());
  assert.deepEqual(await promotionRecords(), beforePractice);
  await page.getByRole("button", { name: "Try again" }).click();
  check("Promotion practice can be retried and creates no career or skill record",
    await page.getByRole("button", { name: "Submit assessment file" }).isDisabled());

  await page.goto(base + "/en/bootcamp/excel-foundations");
  const save = page.getByRole("button", { name: "Save draft", exact: true });
  await save.click();
  await page.getByText("Progress saved in this browser.").waitFor();
  check("Excel guest writes its independent local draft", Boolean(await page.evaluate(() =>
    localStorage.getItem("debit-credit-guest-excel-v1"))));

  await page.goto(base + "/en/competition?view=practice", { waitUntil: "domcontentloaded" });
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
