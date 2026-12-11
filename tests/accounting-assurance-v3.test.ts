import { expect, it } from "vitest";
import { academyPracticeLessons } from "@/lib/accounting/academy-lessons";
import { accountByCode } from "@/lib/accounting/account-city-pilot";
import { accountTreatmentPending } from "@/lib/accounting/account-content-assurance";
import { lifecycles } from "@/lib/accounting/lifecycle-cases";
import { reviewItems, reviewStatus, validateReview } from "@/lib/accounting/review-center";
import { gradeWorkbench, ledgerImpact, needsJournal, originalWorkbenchCases, workbenchCases } from "@/lib/accounting/workbench";
import { accountManualMarkdown } from "@/lib/account-manual-markdown";

const get = (id: string) => workbenchCases.find((item) => item.id === id)!;
const closing = (id: string, code: string) => {
  const scenario = get(id);
  return ledgerImpact(scenario.opening ?? [], scenario.entries).rows.find((row) => row.code === code)?.closing;
};

it("independently checks opening and remaining insurance, accrued expense settlement and customer liability release", () => {
  expect(closing("insurance-payment", "1141")).toBe(12000);
  expect(closing("insurance-january", "1141")).toBe(11000);
  expect(ledgerImpact([], get("insurance-january").entries).totals).toMatchObject({ assets: -1000, profit: -1000, cash: 0 });
  expect(closing("settle-maintenance", "2210")).toBe(0);
  expect(ledgerImpact([], get("settle-maintenance").entries).totals).toMatchObject({ liabilities: -3750, profit: 0, cash: -3750 });
  expect(closing("customer-advance-earn", "2123")).toBe(0);
  expect(closing("customer-paid", "1120")).toBe(0);
  expect(closing("supplier-settlement", "2100")).toBe(0);
  expect(closing("employee-advance-return", "1132")).toBe(0);
  expect(closing("petty-replenish", "1101")).toBe(2500);
});

it("distinguishes FIFO and average, valuation, depreciation and loss on disposal", () => {
  expect(closing("fifo-dispatch", "1200")).toBe(1120);
  expect(closing("moving-average", "1200")).toBe(960);
  expect(closing("nrv-item", "1200")).toBe(4000);
  expect(closing("equipment-first-year", "1390")).toBe(-8000);
  expect(closing("dispose-equipment-loss", "1300")).toBe(0);
  expect(closing("dispose-equipment-loss", "1390")).toBe(0);
  expect(ledgerImpact([], get("dispose-equipment-loss").entries).totals).toMatchObject({ assets: -4000, profit: -4000, cash: 6000 });
  expect(ledgerImpact([], get("current-bank-transfer").entries).totals).toMatchObject({ assets: 0, profit: 0, cash: 0 });
});

it("accepts equivalent journal grouping while rejecting balanced misclassification", () => {
  const scenario = get("loan-instalment");
  expect(gradeWorkbench(scenario, "post", [
    { code: "2300", side: "debit", amount: 4000 },
    { code: "5610", side: "debit", amount: 300 },
    { code: "1110", side: "credit", amount: 4300 },
  ])).toBe("correct");
  expect(gradeWorkbench(scenario, "post", [
    { code: "2300", side: "debit", amount: 4300 },
    { code: "1110", side: "credit", amount: 4300 },
  ])).toBe("treatment");
  expect(closing("loan-instalment", "2300")).toBe(-16000);
  expect(gradeWorkbench(get("duplicate-remittance"), "reject", [])).toBe("correct");
  expect(gradeWorkbench(get("count-variance"), "hold", [])).toBe("decision");
  expect(needsJournal("escalate")).toBe(false);
});

it("preserves catalog identifiers and isolates treatment holds from the new public case batch", () => {
  expect(accountByCode.size).toBe(197);
  expect(originalWorkbenchCases).toHaveLength(15);
  expect(lifecycles).toHaveLength(10);
  expect(academyPracticeLessons.size).toBe(6);
  expect(reviewItems.filter(({ pending }) => pending)).toHaveLength(32);
  const manual = accountManualMarkdown();
  for (const code of ["4192","2370","5660"]) {
    expect(manual.split(`### ${code}`)[1].split("###")[0]).toContain("Treatment under review");
  }
  for (const scenario of workbenchCases.slice(originalWorkbenchCases.length)) {
    expect(scenario.entries.some(({ code }) => accountTreatmentPending(code))).toBe(false);
  }
});

it("invalidates decisions on content changes and requires scoped human records", () => {
  const item = reviewItems.find(({ account }) => account.code === "1141")!;
  const sample = { account: "1141", reviewer: "Synthetic test reviewer", capacity: "Test fixture",
    reviewDate: "2026-01-01", scope: "Scope fixture", version: item.version, comments: "", corrections: "", decision: "accepted" };
  const record = validateReview(sample);
  expect(reviewStatus(item, [])).toBe("pending");
  expect(reviewStatus(item, [record])).toBe("accepted");
  expect(reviewStatus({ ...item, version: "changed" }, [record])).toBe("re-review");
  expect(() => validateReview({ ...sample, version: "outdated" })).toThrow(/version/);
  expect(() => validateReview({ ...sample, reviewDate: "2026-02-30" })).toThrow(/actual date/);
  expect(() => validateReview({ ...sample, decision: "rejected" })).toThrow(/corrections/);
});
