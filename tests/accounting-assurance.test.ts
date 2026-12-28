// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { getAcademyLesson } from "@/data/academy";
import { getDetectiveCase } from "@/data/detective/cases";
import { accountByCode, accountCityPilot, gradePilot, pilotImpact } from "@/lib/accounting/account-city-pilot";
import { newBankWorkpaper, bankReconciliation } from "@/lib/bank-reconciliation/engine";
import { adjustedBalances, projectStatements } from "@/lib/student/financial-statements";
import { gradeStudent, emptyStudentState, studentLedger, trialTotals } from "@/lib/student/unit";
import { guestMissionAvailable, readGuestStudent, submitGuestStudent } from "@/lib/student/guest-practice";

describe("accounting assurance", () => {
  it("keeps the perpetual sales revenue and expense legs separate", () => {
    const example = getAcademyLesson("journal-entry-masterclass", "cash-credit-sales")?.example;
    expect(example?.lines).toEqual(expect.arrayContaining([
      expect.objectContaining({ accountEn: "Accounts receivable", debit: 22800, credit: 0 }),
      expect.objectContaining({ accountEn: "Sales revenue", debit: 0, credit: 20000 }),
      expect.objectContaining({ accountEn: "Cost of sales", debit: 12000, credit: 0 }),
      expect.objectContaining({ accountEn: "Inventory", debit: 0, credit: 12000 }),
    ]));
  });

  it("corrects the expense and old collection without duplicating bank postings", () => {
    for (const [slug, debit, credit, amount] of [
      ["missing-profit", "Equipment", "Office Expenses", 35000],
      ["entry-distorted-financials", "Revenue", "Accounts Receivable", 20000],
    ] as const) {
      expect(getDetectiveCase(slug)?.accountingTreatment[0].lines).toEqual([
        expect.objectContaining({ accountEn: debit, debit: amount, credit: 0 }),
        expect.objectContaining({ accountEn: credit, debit: 0, credit: amount }),
      ]);
    }
  });

  it("uses twenty distinct accounts and reconciles each impact to the equation", () => {
    expect(new Set(accountCityPilot.map(({ code }) => code)).size).toBe(20);
    for (const row of accountCityPilot) {
      expect(accountByCode.has(row.code)).toBe(true);
      expect(row.situation.ar).not.toBe(row.situation.en);
      for (const entry of [row.entry, row.variationEntry]) {
        expect(entry[0]).not.toEqual(entry[1]);
        expect(gradePilot(entry, [entry[1], entry[0]], 10000, 10000)).toBe(false);
        const { totals, rows } = pilotImpact(entry, 10000);
        expect(totals.assets).toBe(totals.liabilities + totals.equity);
        expect(rows.map(({ debit, credit }) => [debit, credit])).toEqual([[10000, 0], [0, 10000]]);
      }
    }
  });

  it("preserves the asset exchange, depreciation and advance distinctions", () => {
    expect(pilotImpact(["1300", "1110"], 30000).totals).toEqual({
      assets: 0, cash: -30000, equity: 0, liabilities: 0, revenue: 0, expenses: 0, profit: 0,
    });
    expect(pilotImpact(["5300", "1390"], 200).totals).toMatchObject({
      assets: -200, equity: -200, expenses: 200, cash: 0, profit: -200,
    });
    expect(pilotImpact(["1110", "2123"], 10000).totals).toMatchObject({
      assets: 10000, liabilities: 10000, revenue: 0, profit: 0,
    });
    expect(pilotImpact(["1110", "1120"], 10000).totals).toMatchObject({ assets: 0, cash: 10000, revenue: 0 });
  });

  it("recognizes an accrual and a prepayment in different periods", () => {
    expect(pilotImpact(["5110", "2210"], 10000).totals).toMatchObject({ liabilities: 10000, profit: -10000, cash: 0 });
    expect(pilotImpact(["1140", "1110"], 10000).totals).toMatchObject({ assets: 0, cash: -10000, expenses: 0 });
    expect(pilotImpact(["5100", "1140"], 10000).totals).toMatchObject({ assets: -10000, cash: 0, profit: -10000 });
  });

  it("independently reconciles the accounting unit and reporting case", () => {
    const state = studentLedger(["journal-capital", "journal-equipment", "journal-inventory", "journal-service", "journal-receipt", "journal-rent"]);
    expect(state).toEqual({ cash: 84000, capital: -100000, equipment: 20000, inventory: 15000, payable: -15000, receivable: 5000, revenue: -12000, rent: 3000 });
    expect(trialTotals(state)).toEqual({ debit: 127000, credit: 127000 });
    expect(projectStatements(adjustedBalances)).toMatchObject({
      debit: 300000, credit: 300000, assets: 190000, liabilitiesAndEquity: 190000,
      currentAssets: 110000, nonCurrentAssets: 80000, equity: 110000, netProfit: 20000,
    });
  });

  it("rejects duplicate posting and keeps free practice from granting prerequisite completion", () => {
    localStorage.clear();
    const entry = { revision: 0, step: "ledger-cash", answer: { amount: 84000 } };
    expect(() => gradeStudent(emptyStudentState(), entry, "2026-12-11")).toThrow("STEP_LOCKED");
    expect(submitGuestStudent(entry, emptyStudentState(), true)).toMatchObject({
      correct: true, evidence: [], data: { accepted: ["ledger-cash"] },
    });
    expect(readGuestStudent().accepted).toEqual(["ledger-cash"]);
    expect(readGuestStudent(true).accepted).toEqual([]);
    expect(guestMissionAvailable("journal-inventory")).toBe(false);
    expect(guestMissionAvailable("business-world")).toBe(true);
    const wrong = { revision: 0, step: "document-control", answer: { action: "post-duplicate" } };
    expect(gradeStudent(emptyStudentState(), wrong, "2026-12-11").correct).toBe(false);
  });

  it("requires book entries for omitted transactions without reposting timing differences", () => {
    const work = newBankWorkpaper();
    expect(bankReconciliation(work).reconciled).toBe(false);
    work.matches = { "s-receipt": "b-receipt", "s-supplier": "b-supplier" };
    work.classifications = { "s-fee": "book-adjustment", "s-direct": "book-adjustment", "b-transit": "timing", "b-cheque": "timing" };
    work.journals = [
      { itemId: "s-fee", debit: "bank-charges", credit: "bank", amount: 250 },
      { itemId: "s-direct", debit: "bank", credit: "accounts-receivable", amount: 4000 },
    ];
    expect(bankReconciliation(work)).toMatchObject({
      matched: true, classification: true, reconciled: true,
      adjustedStatement: 128750, adjustedBook: 128750, difference: 0,
    });
  });
});
