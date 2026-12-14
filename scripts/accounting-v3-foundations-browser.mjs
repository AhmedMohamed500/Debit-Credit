import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import catalog from "../lib/bootcamp/foundation-catalog.ts";

const { bootcampMissions, foundationEntries } = catalog;

const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const base = process.env.GAMING_QA_URL ?? "http://127.0.0.1:3126";
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const chooseMission = (mission) => page.goto(`${base}/en/bootcamp?mission=${mission.id}&practice=free`);
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const main = page.locator(".fdn-interaction-area");
  for (const mission of bootcampMissions) {
    await chooseMission(mission);
    for (const task of mission.tasks) {
      await main.locator(".fdn-task-prompt").waitFor();
      if (task.kind === "transfer") {
        await btn("Move the money").click();
        await btn("I saw the movement · continue").click();
      } else if (task.kind === "multiple") {
        for (const id of task.answer) {
          const text = task.choices.find((choice) => choice.id === id).label.en;
          await main.getByRole("button", { name: text, exact: true }).click();
        }
        await btn("Check affected accounts").click();
      } else if (task.kind === "choice") {
        const text = task.choices.find((choice) => choice.id === task.answer[0]).label.en;
        await main.locator(".fdn-destinations").getByRole("button", { name: text }).click();
      } else if (task.kind === "equation") {
        for (const [index, value] of task.answer.entries()) await main.getByRole("spinbutton").nth(index).fill(value);
        await btn("Check balance").click();
      } else if (task.kind === "movement") {
        for (const [index, row] of task.rows.entries()) {
          const option = row.options.find((choice) => choice.id === task.answer[index]);
          await btn(`${row.label.en} · ${option.label.en}`).click();
        }
        await btn("Check movements").click();
      } else if (task.kind === "station" && mission.mechanic === "cycle") {
        await main.locator('.fdn-cycle button[aria-current="step"]').click();
        await btn("Continue journey").click();
      } else if (task.kind === "station") {
        await btn("Evidence inspected · continue").click();
      } else if (task.kind === "journal") {
        const { lines } = foundationEntries.find((item) => item.id === task.entryId);
        for (let index = 2; index < lines.length; index++) await btn("Add row").click();
        for (const [index, line] of lines.entries()) {
          const row = index + 1;
          await page.getByLabel(`Account line ${row}`, { exact: true }).selectOption(line.account);
          if (line.debit) await page.getByLabel(`Debit line ${row}`, { exact: true }).fill(String(line.debit));
          if (line.credit) await page.getByLabel(`Credit line ${row}`, { exact: true }).fill(String(line.credit));
        }
        await btn("Check entry").click();
      } else throw new Error(`Unsupported Foundations task: ${task.kind}`);
      await main.getByRole("button", { name: "Next", exact: true }).click();
    }
    await btn(mission.id === "mizan-boss" ? "Unlock Mizan Trading" : "Collect reward · next mission").click();
    console.log("PASS Foundations mission", mission.id);
  }
  await page.reload();
  assert.equal(await page.evaluate(() =>
    JSON.parse(localStorage.getItem("debit-credit-guest-free-foundations-v1")).completedMissionIds.length), 13);
  console.log("PASS all 13 guest Foundations missions retained after reload");
} finally {
  await browser.close();
}
