import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { accountSimulations, projectAccountSimulation } from "../lib/accounting/account-city-simulations";
import type { AccountingCase } from "../lib/accounting/workbench";
import { mkdir, writeFile } from "node:fs/promises";

const base = process.env.GAMING_QA_URL ?? "http://127.0.0.1:3148";
const browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless:true });
const page = await browser.newPage({ viewport:{ width:1440,height:900 } });
page.setDefaultNavigationTimeout(90000);
const results: string[] = [];
const errors: string[] = [];
page.on("pageerror", (error) => errors.push(error.message));
const supported = () => page.locator(".fg-account-answer p[role=status][data-correct=true]");
async function stage(index: number) {
  await page.getByRole("navigation",{name:"Account learning stages",exact:true}).getByRole("button").nth(index).click();
  await page.waitForURL((url)=>url.searchParams.get("focus")===String(index+1));
}
async function answer(value:number) {
  await page.locator(".fg-account-answer input").fill(String(value));
  await page.locator(".fg-account-answer button").click();
  await supported().waitFor();
}
async function solve(item: AccountingCase, checkWrong = false) {
  const editor=page.locator(".ag-case-file");
  await editor.locator(".ag-case-document summary").click();
  await editor.getByLabel("Accounting decision",{exact:true}).selectOption(item.choice);
  if (item.entries.length) {
    const fields=editor.locator(".ag-journal-row");
    while (await fields.count() < item.entries.length) await editor.getByRole("button",{name:"Add a journal line"}).click();
    for(const [index,line] of item.entries.entries()) {
      await fields.nth(index).locator("select").nth(0).selectOption(line.code);
      await fields.nth(index).locator("select").nth(1).selectOption(line.side);
      await fields.nth(index).locator("input").fill(String(line.amount));
    }
    if (checkWrong) {
      await fields.first().locator("input").fill(String(item.entries[0].amount+1));
      await editor.getByRole("button",{name:"Check my decision and entry"}).click();
      await editor.getByText("Debit and credit totals differ.",{exact:false}).waitFor();
      await fields.first().locator("input").fill(String(item.entries[0].amount));
    }
  }
  await editor.getByRole("button",{name:"Check my decision and entry"}).click();
  await editor.getByLabel("Explain why").selectOption("supported");
  await editor.getByRole("button",{name:"Check my explanation"}).click();
}
try {
  for(const [code,lesson] of accountSimulations) {
    if(code==="2100" || (process.argv[2] && !process.argv.slice(2).includes(code))) continue;

    const response=await page.goto(base+"/en/account-guide?account="+code+"&focus=1",{waitUntil:"networkidle"});
    assert(response?.ok());
    const simulation=page.locator('[data-simulation="'+code+'"]');
    await simulation.locator("select[name=source]").selectOption("arbitrary");
    await simulation.locator(".fg-account-answer button").click();
    await simulation.getByRole("status").waitFor();
    await simulation.locator("select[name=source]").selectOption("evidence");
    await simulation.locator(".fg-account-answer button").click();
    await stage(1);
    await simulation.locator(".fg-motion-controls button").last().click();
    const projection=projectAccountSimulation(lesson.cycle.opening,lesson.cycle.stages,lesson.cycle.stages.length);
    await answer(Math.abs(projection.rows.find((row)=>row.code===code)?.closing??0));
    await stage(2);
    for(const [index,tx] of lesson.cycle.stages.entries()) {
      if(index) await simulation.getByRole("button",{name:"Next transaction"}).click();
      await solve(tx,index===0);
      await page.locator('[data-simulation="'+code+'"][data-posted="'+(index+1)+'"]').waitFor();
    }
    await stage(3);
    await answer(projection.totals.profit);
    await stage(4);
    await solve(lesson.change);
    await stage(5);
    await simulation.locator(".fg-account-answer input").fill(String(lesson.check.answer+1));
    await simulation.locator(".fg-account-answer button").click();
    await simulation.locator('p[data-correct=false]').waitFor();
    await answer(lesson.check.answer);
    await page.getByText("6/6",{exact:true}).waitFor();
    await page.reload();
    await page.getByText("6/6",{exact:true}).waitFor();
    results.push(code+" · all six stages, incorrect/correct actual journal, variation, independent retry, reload");
    console.log("PASS "+results.at(-1));
  }
  assert.deepEqual(errors,[]);
} finally {
  await mkdir("artifacts/pr60-recovery",{recursive:true});
  await writeFile(process.argv[2] ? "artifacts/pr60-recovery/batch-targeted.json" : "artifacts/pr60-recovery/batch-browser.json",JSON.stringify({results,errors},null,2));
  await browser.close();
}
