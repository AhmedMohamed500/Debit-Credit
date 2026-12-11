import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import EmbeddedPostgres from "embedded-postgres";
import { chromium } from "playwright-core";
import pg from "pg";
import {
  bootcampMissions,
  foundationEntries,
} from "../lib/bootcamp/foundation-catalog.ts";
import {
  completeBootcampMission,
  createBootcampState,
  currentFoundationTask,
  submitFoundationTask,
} from "../lib/bootcamp/engine.ts";
import { initialState } from "../lib/campaign/director.ts";
import { firstDayDocuments, submitFirstDayDocument } from "../lib/campaign/first-day.ts";
import { markFirstShiftLedgerReviewed } from "../lib/campaign/first-shift-hub.ts";
import { stepIds } from "../lib/student/unit.ts";
import { statementMissionIds, statementMissions } from "../lib/student/financial-statements.ts";

const base = "http://127.0.0.1:3118";
const output = path.resolve("artifacts/landing-final-v2");
const temporary = path.join(output, "tmp");
const databaseDir = path.join(output, "database");
const connection =
  "postgresql://postgres:journey-v11-local-only@127.0.0.1:55436/journey_v11_test";
const results = [];
const browserErrors = [];
let app;
let browser;
let database;
let pool;

const record = (name, condition = true) => {
  assert.ok(condition, name);
  results.push(name);
  console.log("PASS", name);
};
const waitForHttp = async () => {
  for (let attempt = 0; attempt < 90; attempt++) {
    try {
      const response = await fetch(base + "/en");
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error("Journey QA application did not start");
};
const stopChild = async (child) => {
  if (!child || child.exitCode !== null) return;
  if (process.platform === "win32") {
    const killer = spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
      windowsHide: true,
      stdio: "ignore",
    });
    await new Promise((resolve) => killer.once("exit", resolve));
  } else child.kill("SIGTERM");
};
const screenshot = async (page, label) => {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(output, `${label}.png`), fullPage: true });
};
const layoutFits = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const signUp = async (page, email, locale) => {
  const password = "Journey-v11-local!123";
  await page.goto(`${base}/${locale}/signup?next=/${locale}/journey`);
  await page.locator('[name="name"]').fill("Journey QA Student");
  await page.locator('[name="email"]').fill(email);
  await page.locator('[name="password"]').fill(password);
  await page.locator('[name="confirm"]').fill(password);
  await page.locator('.auth-email-form button[type="submit"]').click();
  await page.waitForURL(`**/${locale}/login?**`);
  await page.locator('[name="email"]').fill(email);
  await page.locator('[name="password"]').fill(password);
  await page.locator('.auth-email-form button[type="submit"]').click();
  await page.waitForURL(`**/${locale}/student-profile?**`);
  const profile = {
    fullName: "Journey QA Student",
    phone: "+20 100 123 4567",
    country: "Egypt",
    location: "Cairo",
    institution: "Fixture University",
    degree: "BCom in progress",
    field: "Accounting",
    graduationYear: "2028",
    languages: "Arabic, English",
  };
  for (const [name, value] of Object.entries(profile))
    await page.locator(`[name="${name}"]`).fill(value);
  await page.locator('[name="experienceLevel"]').selectOption("student");
  await page.getByRole("button", { name: locale === "ar" ? "احفظ وابدأ التعلم" : "Save and start learning" }).click();
  await page.waitForURL(`**/${locale}/journey`);
  await page.locator(".journey-shell").waitFor();
  record(`${locale} student account created in isolated browser database`);
  record(`${locale} essential student profile completed through the real form`);
  return password;
};
const signIn = async (page, email, password, locale = "en") => {
  await page.goto(`${base}/${locale}/login?next=/${locale}/journey`);
  await page.locator('[name="email"]').fill(email);
  await page.locator('[name="password"]').fill(password);
  await page.locator('.auth-email-form button[type="submit"]').click();
  await page.waitForURL(`**/${locale}/journey`);
};
const solveFoundations = (count = bootcampMissions.length) => {
  let state = createBootcampState();
  for (const mission of bootcampMissions.slice(0, count)) {
    for (const task of mission.tasks) {
      const response =
        task.kind === "journal"
          ? foundationEntries.find((entry) => entry.id === task.entryId).lines
          : task.answer;
      const result = submitFoundationTask(
        state,
        mission.id,
        task.id,
        response,
      );
      assert.equal(result.correct, true);
      state = result.state;
    }
    state = completeBootcampMission(state, mission.id, 0);
  }
  return state;
};
const completeFirstMissionThroughServer = async (page) => {
  let progress = await page.evaluate(() =>
    fetch("/api/v1/me/progress", { credentials: "same-origin" }).then((response) =>
      response.json(),
    ),
  );
  let state = progress.foundations.data;
  let revision = progress.foundations.revision;
  let task = currentFoundationTask(state);
  while (task) {
    const response =
      task.kind === "journal"
        ? foundationEntries.find((entry) => entry.id === task.entryId).lines
        : task.answer;
    progress = await page.evaluate(
      async ({ missionId, taskId, answer, currentRevision }) => {
        const result = await fetch("/api/v1/me/progress", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            commandId: crypto.randomUUID(),
            missionId,
            taskId,
            response: answer,
            revision: currentRevision,
          }),
        });
        if (!result.ok) throw new Error(`Foundation API ${result.status}`);
        return result.json();
      },
      {
        missionId: "business-world",
        taskId: task.id,
        answer: response,
        currentRevision: revision,
      },
    );
    state = progress.data;
    revision = progress.revision;
    task = currentFoundationTask(state);
  }
  await page.reload();
  const completion = page.getByRole("button", {
    name: "Collect reward · next mission",
    exact: true,
  });
  await completion.waitFor();
  const metric = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/v1/me/beta-event") &&
      response.request().postData()?.includes("first_mission_completed"),
  );
  await completion.click();
  await metric;
};
const seedServerProgress = async (
  email,
  foundations,
  accepted,
  gameState = null,
) => {
  const user = await pool.query('SELECT id FROM app_user WHERE email=$1', [email]);
  assert.equal(user.rowCount, 1);
  for (const [domain, data] of [
    ["foundations", foundations],
    [
      "student-unit1",
      {
        version: 1,
        accepted,
        attempts: Object.fromEntries(accepted.map((id) => [id, 1])),
        completedAt:
          accepted.length === stepIds.length
            ? "2026-11-13T00:00:00.000Z"
            : null,
      },
    ],
  ])
    await pool.query(
      `INSERT INTO cloud_progress (id,"userId",domain,data,revision,provenance,"createdAt","updatedAt")
       VALUES ($1,$2,$3,$4::jsonb,1,'SERVER',now(),now())
       ON CONFLICT ("userId",domain) DO UPDATE SET data=excluded.data,revision=cloud_progress.revision+1,"updatedAt"=now()`,
      [randomUUID(), user.rows[0].id, domain, JSON.stringify(data)],
    );
  if (gameState)
    await pool.query(
      `INSERT INTO cloud_progress (id,"userId",domain,data,revision,provenance,"createdAt","updatedAt")
       VALUES ($1,$2,'local-backup/debit-credit-world-v2',$3::jsonb,1,'LOCAL_BACKUP',now(),now())
       ON CONFLICT ("userId",domain) DO UPDATE SET data=excluded.data,revision=cloud_progress.revision+1,"updatedAt"=now()`,
      [randomUUID(), user.rows[0].id, JSON.stringify(gameState)],
    );
};
const completeShiftState = () => {
  let state = initialState();
  for (const document of firstDayDocuments)
    state = submitFirstDayDocument(
      state,
      document.id,
      JSON.stringify(document.expected),
      1000,
    ).state;
  return markFirstShiftLedgerReviewed(state);
};

try {
  await mkdir(temporary, { recursive: true });
  database = new EmbeddedPostgres({
    databaseDir,
    user: "postgres",
    password: "journey-v11-local-only",
    port: 55436,
    persistent: true,
    createPostgresUser: false,
    postgresFlags: ["-h", "127.0.0.1"],
    onLog: () => {},
    onError: (error) => console.error(String(error)),
  });
  if (!existsSync(path.join(databaseDir, "PG_VERSION")))
    await database.initialise();
  await database.start();
  const admin = database.getPgClient("postgres", "127.0.0.1");
  await admin.connect();
  if (
    !(await admin.query("SELECT 1 FROM pg_database WHERE datname='journey_v11_test'"))
      .rowCount
  )
    await admin.query("CREATE DATABASE journey_v11_test");
  await admin.end();
  const env = {
    ...process.env,
    APP_BUILD_DIR: process.env.APP_BUILD_DIR || ".next-backend-test",
    DATABASE_URL: connection,
    DIRECT_URL: connection,
    DATABASE_DRIVER: "postgres",
    BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
    BETTER_AUTH_URL: base,
  };
  const migration = spawn(
    process.execPath,
    ["node_modules/prisma/build/index.js", "migrate", "deploy"],
    { env, stdio: "inherit", windowsHide: true },
  );
  await new Promise((resolve, reject) =>
    migration.once("exit", (code) =>
      code === 0 ? resolve() : reject(new Error("Migration failed")),
    ),
  );
  pool = new pg.Pool({ connectionString: connection });
  await pool.query("DELETE FROM app_user");
  await pool.query("DELETE FROM auth_rate_limit");
  const built = process.env.JOURNEY_QA_BUILT === "1";
  app = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", built ? "start" : "dev",
      ...(!built && process.env.JOURNEY_QA_WEBPACK === "1" ? ["--webpack"] : []),
      "-H", "127.0.0.1", "-p", "3118"],
    { env, stdio: "inherit", windowsHide: true },
  );
  await waitForHttp();
  browser = await chromium.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
    env: { ...process.env, TEMP: temporary, TMP: temporary },
    args: ["--disable-background-networking", "--no-first-run"],
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("dialog", (dialog) => dialog.accept());
  const primaryEmail = "journey-primary@v11.test";
  const secondaryEmail = "journey-secondary@v11.test";
  const landingWidths = [320, 390, 430, 768, 1024, 1280, 1440, 1920];
  for (const locale of process.env.JOURNEY_QA_AUTH_ONLY === "1" ? [] : ["ar", "en"]) {
    for (const width of landingWidths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base + "/" + locale);
      await page.locator(".lf-hero h1").waitFor();
      record(`${locale} landing fits ${width}px`, await layoutFits(page));
      record(`${locale} landing direction at ${width}px`,
        (await page.locator(".landing-final").getAttribute("dir")) === (locale === "ar" ? "rtl" : "ltr"));
      record(`${locale} landing menu mode at ${width}px`,
        (await page.locator(".marketing-nav .platform-menu").isVisible()) === (width <= 870));
      if (width === 390 || width === 1440) {
        await page.locator(".season-training-grid").first().scrollIntoViewIfNeeded();
        await page.evaluate(async () => {
          await Promise.all([...document.querySelectorAll(".landing-final img")].map((img) => {
            img.loading = "eager";
            return img.decode();
          }));
          window.scrollTo({ top: 0, behavior: "instant" });
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
        record(`${locale} landing artwork decodes at ${width}px`);
        await screenshot(page, `landing-final-${locale}-${width}`);
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + "/" + locale);
    const menu = page.locator(".marketing-nav .platform-menu");
    await menu.click();
    record(`${locale} mobile menu opens`, (await menu.getAttribute("aria-expanded")) === "true");
    const nav = page.locator("#landing-navigation");
    await nav.locator('a[href="#features"]').click();
    await page.waitForURL((url) => url.hash === "#features");
    record(`${locale} anchor navigation closes the mobile menu`,
      page.url().endsWith("#features") && (await menu.getAttribute("aria-expanded")) === "false");
    await menu.click();
    const alternate = locale === "ar" ? "en" : "ar";
    await nav.locator(".platform-lang").click();
    await page.waitForURL(base + "/" + alternate);
    record(`${locale} locale switch opens the alternate landing page`);
    await page.goto(base + "/" + locale);
    const openInPlace = page.locator(".lf-outline");
    await openInPlace.click();
    record(`${locale} explore CTA opens the journey section`, page.url().endsWith("#journey"));
    const links = await page.locator(".landing-final a").evaluateAll((anchors) => [...new Set(anchors.map((a) => a.getAttribute("href")))]);
    for (const link of links) {
      if (link.startsWith("#")) {
        record(`${locale} anchor ${link} exists`, (await page.locator(link).count()) === 1);
        continue;
      }
      assert.ok(link.startsWith("/"), `Expected existing internal destination: ${link}`);
      const result = await context.request.get(base + link, { maxRedirects: 5 });
      record(`${locale} landing link ${link} resolves`, result.status() === 200);
    }
    record(`${locale} landing shows eight levels and authentic V2 counts`,
      (await page.locator(".lf-levels a").count()) === 8 &&
      (await page.locator(".lf-stats strong").allTextContents()).slice(0, 3).join() === "8,29,5");
    const firstFaq = page.locator(".season-faq details").first();
    await firstFaq.locator("summary").press("Enter");
    record(`${locale} FAQ opens with keyboard and reveals its answer`, await firstFaq.locator("p").isVisible());
    await firstFaq.locator("summary").press("Space");
    record(`${locale} FAQ closes with keyboard`, !(await firstFaq.locator("p").isVisible()));
    record(`${locale} landing metadata includes the approved Open Graph asset`,
      (await page.locator('meta[property="og:image"]').getAttribute("content"))?.endsWith("/landing/final-v2/hero.webp"));
    await page.locator(".lf-hero .lf-gold").click();
    await page.waitForURL(`**/${locale}/journey`);
    record(`${locale} primary CTA opens guest training`, await page.locator("[data-guest-journey]").isVisible());
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  const password = await signUp(page, primaryEmail, "en");
  await page.locator(".student-journey-page").waitFor();
  await page.waitForTimeout(1500);
  const journeyText = await page.locator(".student-journey-page").innerText();
  console.log("JOURNEY STATE", journeyText.slice(0, 1000));
  const startLink = page.locator(".journey-primary-cta, .student-next-action a").first();
  record("new student starts at Accounting Foundations", (await startLink.getAttribute("href")) === "/en/bootcamp?mission=business-world");
  record("new student journey fits 1440px", await layoutFits(page));
  await screenshot(page, "new-student-en-1440");

  await startLink.click();
  await page.getByRole("button", { name: "Move the money", exact: true }).click();
  await page.getByRole("button", { name: "I saw the movement · continue", exact: true }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.reload();
  await page.locator(".fdn-account-matcher").waitFor();
  record("page refresh resumes the current foundation task");
  await page.locator(".fdn-account-pieces").getByRole("button", { name: "Cash", exact: true }).click();
  await page.locator(".fdn-account-matcher .fdn-primary").click();
  await page.locator(".fdn-error").waitFor();
  record("wrong answer displays corrective feedback without completion");
  await page.locator(".fdn-account-pieces").getByRole("button", { name: "Capital", exact: true }).click();
  await page.locator(".fdn-account-matcher .fdn-primary").click();
  await page.locator(".fdn-task-success").waitFor();
  record("retry accepts the corrected answer through server grading");
  await completeFirstMissionThroughServer(page);
  record("first Accounting Foundations mission completes through server grading");
  const milestone = await pool.query(
    `SELECT p.data FROM cloud_progress p JOIN app_user u ON u.id=p."userId"
     WHERE u.email=$1 AND p.domain='beta-release-metrics-v1'`,
    [primaryEmail],
  );
  record("privacy-conscious beta milestones record signup and first mission", Boolean(
    milestone.rows[0]?.data?.events?.signup &&
      milestone.rows[0]?.data?.events?.firstMissionStarted &&
      milestone.rows[0]?.data?.events?.firstMissionCompleted,
  ));

  await seedServerProgress(primaryEmail, solveFoundations(), stepIds.slice(0, 4));
  await page.goto(base + "/en/journey");
  await page.locator(".student-journey-page").waitFor();
  await page.getByRole("button", { name: /3\. Journal Entries/ }).click();
  record("partial student level deep link targets journal-service", (await page.locator(".journey-primary-cta").getAttribute("href")) === "/en/game/student?focus=journal-service");
  await screenshot(page, "partial-student-en-1440");

  const attempt = (command) => page.evaluate(async (input) => {
    const response = await fetch("/api/v1/me/financial-statements", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    return { status: response.status, result: await response.json() };
  }, command);
  const answersFor = (id) => Object.fromEntries(statementMissions[id].fields.map((field) => [field.id, field.expected]));
  const first = statementMissionIds[0];
  const locked = await attempt({ commandId: randomUUID(), revision: 0, mission: first, answers: answersFor(first) });
  record("server blocks direct Level 6 submissions before prerequisite work", locked.status === 409 && locked.result.error.code === "STEP_LOCKED");

  const shift = completeShiftState();
  await seedServerProgress(
    primaryEmail,
    solveFoundations(),
    [...stepIds],
    shift,
  );
  await page.evaluate((state) => localStorage.setItem("debit-credit-world-v2", state), JSON.stringify(shift));
  await page.goto(base + "/en/journey");
  await page.getByText("7/8", { exact: true }).waitFor();
  record("existing learners keep seven completed levels until Level 6 is passed");
  record("7/8 displays 88% before Level 6 acceptance", (await page.locator(".journey-total-progress i").getAttribute("style")).includes("88%"));
  record("Level 6 is the next required level for an existing learner", (await page.locator(".journey-primary-cta").getAttribute("href")) === "/en/bootcamp/financial-statements?mission=classify-balances");
  const section = (locale) => `/${locale}/bootcamp/financial-statements`;
  await page.locator(".journey-primary-cta").click();
  await page.getByRole("heading", { name: "Classify account balances" }).waitFor();
  await screenshot(page, "level-6-classification-desktop");
  const wrongInput = { commandId: randomUUID(), revision: 0, mission: first, answers: { ...answersFor(first), cash: "liability" } };
  const wrong = await attempt(wrongInput);
  record("wrong answers are server-graded and do not advance", wrong.status === 200 && !wrong.result.correct && wrong.result.data.accepted.length === 0);
  const replay = await attempt(wrongInput);
  record("command replay keeps attempts and revision unchanged", replay.status === 200 && replay.result.revision === wrong.result.revision && replay.result.data.attempts[first] === 1);
  const mismatch = await attempt({ ...wrongInput, answers: answersFor(first) });
  record("same command cannot be replayed with changed answers", mismatch.status === 409 && mismatch.result.error.code === "COMMAND_PAYLOAD_CHANGED");
  async function submitFromScreen(id, override = {}) {
    await page.getByRole("heading", { name: statementMissions[id].title.en, exact: true }).waitFor();
    for (const field of statementMissions[id].fields) {
      const input = page.locator(`[data-field="${field.id}"]`);
      const value = override[field.id] ?? field.expected;
      if (field.options) await input.selectOption(String(value));
      else await input.fill(String(value));
    }
    const saved = page.waitForResponse((response) =>
      response.url().endsWith("/api/v1/me/financial-statements") && response.request().method() === "POST");
    await page.getByRole("button", { name: "Submit for grading" }).click();
    return (await saved).json();
  }
  await page.reload();
  record("wrong screen submission offers feedback and retry", !(await submitFromScreen(first, { cash: "liability" })).correct);
  await page.getByText(/Some answers need another look/).waitFor();
  record("correction is accepted through the screen", (await submitFromScreen(first)).correct);
  await page.reload();
  await page.getByRole("heading", { name: "Map balances to statement lines" }).waitFor();
  record("refresh resumes the exact unaccepted Level 6 assignment");
  for (const id of statementMissionIds.slice(1)) {
    record(`Level 6 ${id} accepted through the screen`, (await submitFromScreen(id)).correct);
    await page.getByText(/Saved and accepted/).waitFor();
    if (id === "build-income-statement") await screenshot(page, "level-6-income-accepted-desktop");
    if (id !== statementMissionIds.at(-1)) await page.getByRole("button", { name: "Next mission" }).click();
  }
  const evidenceCount = await pool.query(
    `SELECT count(*)::int count FROM skill_evidence e JOIN app_user u ON u.id=e."userId"
     WHERE u.email=$1 AND e."evidenceKey"='financial-statements-v1/case/financial-statements' AND e.strength='practiced'`,
    [primaryEmail],
  );
  record("full Level 6 acceptance creates one practiced evidence record", evidenceCount.rows[0]?.count === 1);
  await page.goto(base + "/en/journey");
  await page.getByText("8/8", { exact: true }).waitFor();
  record("full program becomes 8/8 only after all five accepted submissions", (await page.locator(".journey-total-progress i").getAttribute("style")).includes("100%"));
  await page.goto(base + "/en/financial-statements");
  record("legacy financial statements remains a company snapshot", await page.getByText("Recorded net assets").isVisible());
  await page.goto(base + "/en/competition");
  await page.getByRole("heading", { name: "Weekly standings" }).waitFor();
  record("authenticated competition and its standings still open");
  await page.goto(base + "/en/leaderboard");
  await page.waitForURL("**/en/competition");
  record("legacy leaderboard still redirects to competition");
  await page.goto(base + "/en/game/first-shift");
  await page.getByRole("heading", { name: /Your first shift/i }).first().waitFor();
  record("First Shift route opens the existing briefing");
  await page.goto(base + "/en/journey");
  await page.getByText("8/8", { exact: true }).waitFor();
  for (const [number, title, route] of [
    [1, "Accounting Foundations", "/en/bootcamp?mission=business-world"],
    [2, "Source Documents", "/en/game/student?focus=document-control"],
    [3, "Journal Entries", "/en/game/student?focus=journal-service"],
    [4, "General Ledger", "/en/game/student?focus=ledger-cash"],
    [5, "Trial Balance", "/en/game/student?focus=trial-balance"],
    [6, "Financial Statements", "/en/bootcamp/financial-statements?mission=classify-balances"],
    [7, "Review & Analysis", "/en/game/student?focus=classification-error"],
    [8, "Final Company Simulation", "/en/game/first-shift"],
  ]) {
    await page.getByRole("button", { name: new RegExp(`^${number}\\. ${title}`) }).click();
    record(`Level ${number} opens its implemented content`, (await page.locator(".journey-primary-cta").getAttribute("href")) === route);
  }
  record(
    "learning outcomes remain reviewable",
    await page
      .locator(".journey-professional-outcomes")
      .getByRole("link", { name: "Career Profile", exact: true })
      .isVisible(),
  );
  record("Excel Accounting Lab is absent from the core level map", !(await page.locator(".journey-map").innerText()).includes("Excel"));

  await page.getByText("Help improve the beta", { exact: true }).click();
  await page.getByLabel("Experience rating").selectOption("4");
  await page.getByLabel("Topic").selectOption("navigation");
  await page.getByLabel("Optional note").fill("The next mission was clear.");
  const feedbackSaved = page.waitForResponse(
    (response) => response.url().endsWith("/api/v1/me/beta-feedback") && response.ok(),
  );
  await page.getByRole("button", { name: "Send feedback" }).click();
  await feedbackSaved;
  await page.getByText("Thank you — feedback saved.").waitFor();
  await screenshot(page, "beta-feedback-en-1440");
  const feedback = await pool.query(
    `SELECT p.data FROM cloud_progress p JOIN app_user u ON u.id=p."userId"
     WHERE u.email=$1 AND p.domain='beta-release-feedback-v1'`,
    [primaryEmail],
  );
  record("minimal beta feedback saves only the bounded latest response", feedback.rows[0]?.data?.rating === 4 && feedback.rows[0]?.data?.topic === "navigation" && feedback.rows[0]?.data?.comment === "The next mission was clear.");

  const excelBefore = await page.evaluate(() =>
    fetch("/api/v1/me/excel-foundations", { credentials: "same-origin" }).then((response) => response.json()),
  );
  await page.goto(base + "/en/bootcamp/excel-foundations");
  await page.getByRole("heading", { name: /Excel Foundations/ }).waitFor();
  record("Excel Accounting Lab remains a separate route");
  await page.goto(base + "/en/journey");
  await page.getByText("8/8", { exact: true }).waitFor();
  const excelAfter = await page.evaluate(() =>
    fetch("/api/v1/me/excel-foundations", { credentials: "same-origin" }).then((response) => response.json()),
  );
  record("journey use preserves the Excel Accounting Lab record", JSON.stringify(excelBefore) === JSON.stringify(excelAfter));

  for (const theme of ["light", "dark"]) {
    await page.evaluate((value) => localStorage.setItem("debit-credit-theme-v1", value), theme);
    await page.reload();
    await page.getByText("8/8", { exact: true }).waitFor();
    record(`${theme} theme renders the journey`, await page.locator(".journey-shell").isVisible());
    await screenshot(page, `full-en-1440-${theme}`);
  }
  for (const locale of ["ar", "en"])
    for (const viewport of [
      { width: 1920, height: 1080 },
      { width: 1440, height: 900 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
      { width: 320, height: 720 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(`${base}/${locale}/journey`);
      await page.locator(".journey-shell").waitFor();
      record(`${locale} journey fits ${viewport.width}px`, await layoutFits(page));
      record(`${locale} direction is correct at ${viewport.width}px`, (await page.locator(".student-journey-page").getAttribute("dir")) === (locale === "ar" ? "rtl" : "ltr"));
      await screenshot(page, `full-${locale}-${viewport.width}`);
      await page.goto(`${base}${section(locale)}?mission=build-financial-position`);
      await page.getByRole("heading", { name: statementMissions["build-financial-position"].title[locale] }).waitFor();
      record(`${locale} Level 6 fits ${viewport.width}px`, await layoutFits(page));
      record(`${locale} Level 6 direction at ${viewport.width}px`, (await page.locator(".statements-training").getAttribute("dir")) === (locale === "ar" ? "rtl" : "ltr"));
      if (locale === "ar" && viewport.width === 390) await screenshot(page, "level-6-position-mobile-ar");
    }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + "/en/account");
  await page.getByLabel("Account menu", { exact: true }).click();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page.waitForURL("**/en");
  const secondaryPassword = await signUp(page, secondaryEmail, "en");
  await page.getByText("0/8", { exact: true }).waitFor();
  record("account switch does not leak the previous student's progress", await page.getByText("0/8", { exact: true }).isVisible());
  await page.goto(base + section("en"));
  await page.getByRole("heading", { name: "Complete Levels 1–5 to start" }).waitFor();
  record("the second account cannot access the first account’s Level 6 work");
  await page.goto(base + "/en/account");
  await page.getByLabel("Account menu", { exact: true }).click();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page.waitForURL("**/en");
  await pool.query(
    `UPDATE cloud_progress p SET data=jsonb_set(p.data,'{lastSeenAt}',$2::jsonb)
     FROM app_user u WHERE u.id=p."userId" AND u.email=$1
     AND p.domain='beta-release-metrics-v1'`,
    [primaryEmail, JSON.stringify(new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString())],
  );
  await signIn(page, primaryEmail, password);
  await page.getByText("8/8", { exact: true }).waitFor();
  record("returning student restores server progress after account switching");
  await page.waitForTimeout(250);
  const returning = await pool.query(
    `SELECT p.data FROM cloud_progress p JOIN app_user u ON u.id=p."userId"
     WHERE u.email=$1 AND p.domain='beta-release-metrics-v1'`,
    [primaryEmail],
  );
  record("returning learner milestone is derived after a meaningful gap", Boolean(returning.rows[0]?.data?.events?.returningLearner));
  assert.ok(secondaryPassword);

  const guestContext = await browser.newContext();
  const guestPage = await guestContext.newPage();
  for (const locale of ["ar", "en"]) {
    for (const [selector, destination] of [
      ['#cv-ats a[href*="download=pdf"]', `/${locale}/career-profile/cv?download=pdf`],
      ['#cv-ats a[href*="download=docx"]', `/${locale}/career-profile/cv?download=docx`],
      ["#employer-discovery .lf-professional-action", `/${locale}/employer/company`],
    ]) {
      await guestPage.goto(`${base}/${locale}`);
      await guestPage.locator(selector).click();
      if (destination.includes("/career-profile/")) {
        await guestPage.waitForURL((url) => url.pathname + url.search === destination);
        await guestPage.getByRole("button", { name: /Download PDF|تحميل PDF/ }).waitFor();
        record(`${locale} guest can open ${destination}`);
      } else {
        await guestPage.waitForURL(`**/${locale}/signup?next=**`);
        record(`${locale} company registration preserves ${destination}`,
          new URL(guestPage.url()).searchParams.get("next") === destination);
      }
    }
  }
  await guestContext.close();

  for (const format of ["pdf", "docx"]) {
    const download = page.waitForEvent("download", { timeout: 20000 });
    await page.goto(`${base}/en/career-profile/cv?download=${format}`);
    await page.waitForURL((url) => url.pathname === "/en/career-profile/cv" && !url.searchParams.has("download"));
    record(`signed-in learner downloads a CV as ${format}`, (await download).suggestedFilename().endsWith(`.${format}`));
  }
  const plainText = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download plain text", exact: true }).click();
  record("signed-in learner downloads a CV as txt", (await plainText).suggestedFilename().endsWith(".txt"));
  await page.goto(`${base}/en/employer/company`);
  const companyForm = page.locator(".company-editor");
  await companyForm.waitFor();
  record("signed-in visitor can reach the existing company account form");
  const companyName = "Journey QA Accounting";
  await companyForm.getByLabel("Company name", { exact: true }).fill(companyName);
  await companyForm.getByLabel("Recruiter name", { exact: true }).fill("Fixture Recruiter");
  await companyForm.getByLabel("Industry", { exact: true }).fill("Accounting");
  await companyForm.getByLabel("Location", { exact: true }).fill("Cairo");
  await companyForm.getByRole("button", { name: "Save company profile" }).click();
  await companyForm.getByRole("status").filter({ hasText: "Company profile saved." }).waitFor();
  record("employer registration saves fictional company data");

  await page.reload();
  await companyForm.getByRole("link", { name: "Open candidate discovery" }).waitFor();
  record("saved company persists across reload", await companyForm.getByLabel("Company name", { exact: true }).inputValue() === companyName);
  await companyForm.getByRole("link", { name: "Open candidate discovery" }).click();
  await page.waitForURL("**/en/employer/candidates");
  await page.locator(".talent-search-form").waitFor();
  record("registered company opens its candidate discovery workspace");

  const reduced = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const reducedPage = await reduced.newPage();
  await signIn(reducedPage, primaryEmail, password);
  await reducedPage.getByText("8/8", { exact: true }).waitFor();
  record("reduced-motion browser renders without horizontal overflow", await layoutFits(reducedPage));
  await reducedPage.keyboard.press("Tab");
  record("keyboard navigation exposes a visible focus target", await reducedPage.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement !== document.body));
  await reduced.close();
  record("no uncaught browser errors", browserErrors.length === 0);
  await writeFile(
    path.join(output, "browser-qa.json"),
    JSON.stringify(
      {
        base,
        isolatedDatabase: connection.replace(/:[^:@]+@/, ":***@"),
        checks: results.length,
        results,
        browserErrors,
        viewports: [1920, 1440, 768, 390, 320],
        locales: ["ar", "en"],
        productionWrites: false,
      },
      null,
      2,
    ),
  );
  await context.close();
} catch (error) {
  await writeFile(
    path.join(output, "browser-qa-failure.json"),
    JSON.stringify({ results, browserErrors, error: String(error) }, null, 2),
  ).catch(() => {});
  throw error;
} finally {
  if (browser) await browser.close();
  if (pool) await pool.end();
  await stopChild(app);
  if (database) await database.stop().catch(() => {});
}
