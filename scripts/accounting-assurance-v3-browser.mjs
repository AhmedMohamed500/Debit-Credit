import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const base = process.env.GAMING_QA_URL ?? "http://127.0.0.1:3126";
const output = "artifacts/accounting-assurance-v3";
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const checks = [];
const errors = [];
const passed = (label) => { checks.push(label); console.log("PASS", label); };
const selected = (id) => !process.argv[2] || process.argv[2] === id;
const makePage = async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  return page;
};
await mkdir(output, { recursive: true });
try {
  if (selected("lifecycle")) {
    const page = await makePage();
    await page.goto(base + "/en/academy/journal-entry-masterclass/expenses-accruals");
    const timeline = page.getByRole("region", { name: "Account lifecycle simulator" });
    const source = timeline.getByText("Open the source file", { exact: true });
    const decision = timeline.getByRole("combobox", { name: "Accounting decision" });
    const submit = timeline.getByRole("button", { name: "Check my decision and entry" });
    const journal = timeline.getByRole("group", { name: "Journal entry" });
    const complete = async (debit, credit, amount) => {
      await source.click();
      await decision.selectOption("post");
      await journal.getByLabel("Account 1", { exact: true }).selectOption(debit);
      await journal.getByLabel("Account 2", { exact: true }).selectOption(credit);
      await journal.getByLabel("Amount 1", { exact: true }).fill(String(amount));
      await journal.getByLabel("Amount 2", { exact: true }).fill(String(amount));
      await submit.click();
      await timeline.getByLabel("Explain why").selectOption("supported");
      await timeline.getByRole("button", { name: "Check my explanation" }).click();
    };
    await source.click();
    await decision.selectOption("hold");
    await submit.click();
    await timeline.getByText("Check what the documents establish as of the posting date.").waitFor();
    await timeline.getByRole("button", { name: "Evidence hint" }).click();
    await timeline.getByText("Read the coverage schedule and bank debit notice.").waitFor();
    await source.click();
    await complete("1141", "1110", 12000);
    await timeline.getByRole("button", { name: "Open next event" }).waitFor();
    await page.reload();
    await timeline.getByText(/Opening balance 12,000 Dr/).waitFor();
    await timeline.getByLabel(/Predict the effect/).selectOption("-1");
    await timeline.getByRole("button", { name: "Record my prediction" }).click();
    await complete("5140", "1141", 1000);
    await timeline.getByText(/Closing balance 11,000 Dr/).waitFor();
    await timeline.getByText("Your profit prediction matches.").waitFor();
    await timeline.getByRole("table", { name: /T-account/ }).waitFor();
    await timeline.screenshot({ path: output + "/lifecycle-en-1440.png" });
    passed("Lifecycle rejected an unsupported decision, offered a hint and resumed the exact next event with EGP 11,000 closing");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + "/ar/academy/journal-entry-masterclass/expenses-accruals");
    const mobile = page.getByRole("region", { name: "محاكي دورة الحساب" });
    await mobile.getByRole("table", { name: /حساب الأستاذ/ }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    await mobile.screenshot({ path: output + "/lifecycle-ar-390.png" });
    passed("Arabic mobile shows the restored lifecycle without horizontal overflow");
  }
  if (selected("detective")) {
    const page = await makePage();
    await page.goto(base + "/en/detective/missing-7500");
    await page.getByRole("tab", { name: /Bank statement/ }).click();
    for (const open of await page.getByRole("button", { name: "Open evidence" }).all()) await open.click();
    await page.getByRole("tab", { name: "Conclusion" }).click();
    await page.locator(".conclusion-evidence label").filter({ hasText: "Bank fee" }).click();
    await page.getByRole("button", { name: "Customer collection timing difference" }).click();
    await page.getByRole("button", { name: "Confirm conclusion" }).click();
    await page.getByText("The collection appears on both sides with the same reference.").waitFor();
    await page.getByRole("button", { name: /Hint/ }).click();
    await page.locator(".conclusion-evidence label").filter({ hasText: "Supplier payment" }).click();
    await page.getByRole("button", { name: "Two bank movements were not posted" }).click();
    await page.getByRole("button", { name: "Confirm conclusion" }).click();
    await page.getByRole("heading", { name: /Case solved/ }).waitFor();
    await page.reload();
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("debit-credit-detective-v1")).records["detective-d001"].solved), true);
    passed("Detective rejected the initial conclusion, offered hints, accepted the corrected evidence and stored the outcome");
  }
  if (selected("money-flow")) {
    const page = await makePage();
    await page.goto(base + "/en/money-flow/owner-capital");
    await page.getByRole("button", { name: "Hint", exact: true }).click();
    await page.locator(".flow-account").filter({ hasText: "Service revenue" }).click();
    await page.getByRole("button", { name: "Try another move" }).click();
    await page.locator(".flow-account").filter({ hasText: "Company money at the bank" }).click();
    await page.getByRole("button", { name: "Continue reasoning" }).click();
    for (const answer of ["Increased", "Owner capital", "Increased"]) {
      await page.locator(".flow-choice-grid").getByRole("button", { name: answer, exact: true }).click();
      await page.getByRole("button", { name: "Confirm answer" }).click();
    }
    for (const name of ["See financial impact", "What if one word changed?", "Tell me the entry"])
      await page.getByRole("button", { name, exact: true }).click();
    await page.getByRole("button", { name: "Owner deposited capital in bank" }).click();
    await page.getByRole("button", { name: "Finish flow" }).click();
    await page.getByText("FLOW COMPLETE", { exact: true }).waitFor();
    await page.reload();
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("debit-credit-money-flow-v1")).records["flow-capital"].completed), true);
    passed("Money Flow graded the movement, journal explanation and reverse question, then retained completion");
  }
  if (selected("arcade")) {
    const page = await makePage();
    await page.goto(base + "/en/arena");
    const classification = page.locator(".arcade-cabinet").filter({ hasText: "Account Classification" });
    await classification.click();
    for (const name of ["Expense","Liability","Equity","Revenue","Expense","Asset"])
      await page.locator(".decision-options").getByRole("button", { name, exact: true }).click();
    await page.locator(".arcade-result").getByRole("heading", { name: "83%" }).waitFor();
    await page.locator(".arcade-result").getByText("Review this run", { exact: true }).click();
    await page.locator(".arcade-result details p").first().waitFor();
    await classification.click();
    for (const name of ["Asset","Liability","Equity","Revenue","Expense","Asset"])
      await page.locator(".decision-options").getByRole("button", { name, exact: true }).click();
    await page.locator(".arcade-result").getByRole("heading", { name: "100%" }).waitFor();
    await page.reload();
    await classification.getByText(/Best: 100%/).waitFor();
    passed("Arcade records a wrong decision, allows a retry and retains the best completed score");
  }
  if (selected("campaign")) {
    const page = await makePage();
    await page.goto(base + "/en/campaign");
    await page.locator(".story-node").filter({ hasText: "Three papers. Your desk." }).getByRole("link").click();
    await page.waitForURL("**/en/campaign/desk", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "ACCEPT FILE" }).click();
    await page.getByText("Hold the approval. Something is wrong.").waitFor();
    await page.getByRole("button", { name: "Ask Omar" }).click();
    for (const code of ["CAP-001","INV-014","RENT-01"]) {
      await page.locator(".evidence-strip").getByRole("button", { name: new RegExp(code) }).click();
      await page.keyboard.press("Escape");
    }
    await page.getByRole("button", { name: "ACCEPT FILE" }).click();
    await page.getByRole("button", { name: "CONTINUE", exact: true }).click();
    await page.reload();
    await page.getByRole("heading", { name: "Route the paperwork" }).waitFor();
    for (const [code, value] of [["CAP-001","receipt"],["INV-014","purchase"],["RENT-01","expense"]])
      await page.getByLabel(code, { exact: true }).selectOption(value);
    await page.getByRole("button", { name: "CHECK MY WORK" }).click();
    await page.getByRole("button", { name: "CONTINUE", exact: true }).click();
    await page.getByRole("button", { name: "Owner’s capital" }).click();
    await page.getByRole("button", { name: "CHECK MY WORK" }).click();
    await page.getByRole("button", { name: "CONTINUE", exact: true }).click();
    await page.getByLabel("Debit 1", { exact: true }).fill("20000");
    await page.getByLabel("Credit 2", { exact: true }).fill("20000");
    await page.getByRole("button", { name: "CHECK MY WORK" }).click();
    await page.getByRole("button", { name: "FINISH SHIFT · CLAIM REWARD" }).click();
    await page.goto(base + "/en/campaign");
    await page.locator(".story-node.complete").filter({ hasText: "Three papers. Your desk." }).waitFor();
    passed("Campaign reaches its playable desk, handles an error and hint, resumes, and marks the first mission complete");
  }
  if (selected("first-shift")) {
    const page = await makePage();
    await page.goto(base + "/en/game/first-shift");
    const opening = page.getByRole("button", { name: "Open my desk" });
    await opening.click();
    const next = page.locator('.fsh-portal[data-status="active"]').first();
    await next.click();
    const dialog = page.locator(".acw-workspace");
    const decisionStep = dialog.locator(".acw-stepper").getByRole("button", { name: /Professional decision/ });
    const post = dialog.locator("button.action-post");
    await decisionStep.click();
    await post.click();
    await dialog.getByText(/required document\(s\) before posting/).waitFor();
    await dialog.getByRole("button", { name: "Ask Kareem for guidance" }).click();
    async function complete(debit, credit, amount, title) {
      for (const tab of await dialog.getByRole("tab").all()) await tab.click();
      await dialog.locator(".acw-stepper").getByRole("button", { name: /Match evidence/ }).click();
      for (const match of await dialog.getByRole("button", { name: "Matches", exact: true }).all()) await match.click();
      await dialog.locator(".acw-stepper").getByRole("button", { name: /Prepare entry/ }).click();
      await dialog.getByLabel("Account line 1", { exact: true }).selectOption(debit);
      await dialog.getByLabel("Account line 2", { exact: true }).selectOption(credit);
      await dialog.getByLabel("Debit line 1", { exact: true }).fill(String(amount));
      await dialog.getByLabel("Credit line 2", { exact: true }).fill(String(amount));
      await decisionStep.click();
      await post.click();
      await dialog.getByRole("heading", { name: `${title} resolved` }).waitFor();
      await dialog.locator(".acw-exit").click();
    }
    await complete("equipment", "suppliers", 100000, "Supplier Invoice");
    await page.reload();
    await next.click();
    await complete("bank", "customers", 75000, "Customer Receipt");
    await next.click();
    await complete("officeExpense", "cash", 2500, "Office Expense");
    await page.locator(".fsh-portal").filter({ hasText: "Journal" }).click();
    await page.locator(".fd-close").click();
    await page.locator(".fsh-portal").filter({ hasText: "Ledger" }).click();
    await page.locator(".fd-close").click();
    await page.reload();
    await page.waitForFunction(() => {
      const state = JSON.parse(localStorage.getItem("debit-credit-world-v2") ?? "{}");
      return state.legacy?.["first-shift-mission-hub-v1"]?.ledgerReviewed &&
        ["supplier-invoice", "customer-receipt", "office-expense"].every((id) =>
          state.journal.some((entry) => entry.id === `first-day/${id}`));
    });
    await page.getByRole("heading", { name: "The files are cleared. The books are protected." }).waitFor();
    await page.getByRole("button", { name: "RETURN TO MIZAN DESK" }).click();
    const completed = page.locator('.fsh-portal[data-status="completed"], .fsh-portal.is-done');
    await completed.last().waitFor();
    assert.equal(await completed.count(), 5);
    passed("First Shift blocks unsupported posting, resumes after reload and completes all three journals plus journal and ledger review");
  }
  if (selected("missions")) {
    const page = await makePage();
    const unit = "#student-current-task";
    const accepted = () => page.getByText("Correct. Guest practice completed.").waitFor();
    for (const [task, answer] of [["document-control","hold-duplicate"],["classification-error","reclassify-equipment"]]) {
      await page.goto(base + `/en/game/student?focus=${task}&practice=free`);
      await page.locator(`${unit} input[value="${answer}"]`).click();
      await page.locator(unit + " button[type=submit]").click();
      await accepted();
    }
    for (const [id, debit, credit, amount] of [
      ["capital","cash","capital",100000], ["equipment","equipment","cash",20000],
      ["inventory","inventory","payable",15000], ["service","receivable","revenue",12000],
      ["receipt","cash","receivable",7000], ["rent","rent","cash",3000],
    ]) {
      await page.goto(base + `/en/game/student?focus=journal-${id}&practice=free`);
      await page.locator(unit + " select[name=debit]").selectOption(debit);
      await page.locator(unit + " select[name=credit]").selectOption(credit);
      await page.locator(unit + " input[name=amount]").fill(String(amount));
      await page.locator(unit + " button[type=submit]").click();
      await accepted();
    }
    await page.goto(base + "/en/game/student?focus=ledger-cash&practice=free");
    await page.locator(unit + " input[name=amount]").fill("84000");
    await page.locator(unit + " button[type=submit]").click();
    await accepted();
    await page.goto(base + "/en/game/student?focus=trial-balance&practice=free");
    await page.locator(unit + " input[name=debitTotal]").fill("127000");
    await page.locator(unit + " input[name=creditTotal]").fill("127000");
    await page.locator(unit + " button[type=submit]").click();
    await accepted();
    await page.goto(base + "/en/game/student?focus=worksheet&practice=free");
    await page.getByRole("button", { name: "Open office computer" }).click();
    const formula = page.getByLabel("Formula bar", { exact: true });
    await page.getByRole("button", { name: /C10 editable/ }).click();
    await formula.fill("=SUM(C2:C9)");
    await formula.press("Enter");
    await formula.fill("=C10-D10");
    await page.getByRole("button", { name: "Submit workbook for review" }).click();
    await accepted();
    await page.reload();
    await page.getByText(/11 \/ 11 practice tasks/).waitFor();
    passed("All 11 Student Unit tasks accepted in guest practice and restored after reload");

    const lines = {
      cash: ["asset","currentAssets"], receivables: ["asset","currentAssets"], inventory: ["asset","currentAssets"],
      equipment: ["asset","nonCurrentAssets"], "accumulated-depreciation": ["asset","nonCurrentAssets"],
      payables: ["liability","currentLiabilities"], accruals: ["liability","currentLiabilities"], "term-loan": ["liability","nonCurrentLiabilities"],
      "share-capital": ["equity","equity"], "prior-earnings": ["equity","equity"], sales: ["revenue","sales"],
      cost: ["expense","costOfSales"], wages: ["expense","operatingExpenses"], rent: ["expense","operatingExpenses"],
      depreciation: ["expense","operatingExpenses"], interest: ["expense","interest"], tax: ["expense","tax"],
    };
    const position = { currentAssets: 110000, nonCurrentAssets: 80000, currentLiabilities: 30000,
      nonCurrentLiabilities: 50000, equity: 110000, assets: 190000, liabilitiesAndEquity: 190000 };
    for (const [mission, fields] of [
      ["classify-balances", Object.fromEntries(Object.entries(lines).map(([field,[category]]) => [field, category]))],
      ["map-statement-lines", Object.fromEntries(Object.entries(lines).map(([field,[,line]]) => [field, line]))],
      ["build-income-statement", { revenue: 110000, costOfSales: 45000, grossProfit: 65000, operatingExpenses: 35000, operatingProfit: 30000, netProfit: 20000 }],
      ["build-financial-position", position],
      ["review-statements", { currentAssets: 110000, "loan-line": "nonCurrentLiabilities", nonCurrentAssets: 80000,
        grossProfit: 65000, equity: 110000, assets: 190000, liabilitiesAndEquity: 190000 }],
    ]) {
      await page.goto(base + `/en/bootcamp/financial-statements?mission=${mission}&practice=free`);
      for (const [field, value] of Object.entries(fields)) {
        const input = page.locator(`[data-field="${field}"]`);
        if (typeof value === "string") await input.selectOption(value); else await input.fill(String(value));
      }
      await page.getByRole("button", { name: "Submit for grading" }).click();
      await page.getByText(/Accepted in guest practice/).waitFor();
    }
    await page.reload();
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("debit-credit-guest-statements-v1")).length), 5);
    passed("All five Level 6 missions accepted in guest practice and restored after reload");
  }
  assert.deepEqual(errors, []);
} finally {
  await writeFile(output + `/results${process.argv[2] ? "-" + process.argv[2] : ""}.json`, JSON.stringify({ checks, errors }, null, 2));
  await browser.close();
}
