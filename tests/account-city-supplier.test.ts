import { describe, expect, it } from "vitest";
import { supplierProjection, supplierTransactions, supplierVariation, submitSupplierTransaction } from "@/lib/accounting/account-city-supplier";
import { getAccountView } from "@/lib/accounting/account-city-navigation";
import { gradeWorkbench, ledgerImpact } from "@/lib/accounting/workbench";

describe("Account City supplier practice", () => {
  it("posts the three transactions once and reconciles the accounting equation", () => {
    expect(submitSupplierTransaction(0, 1, supplierTransactions[1].entries)).toEqual({ postedCount: 0, result: "order" });
    const incorrect = supplierTransactions[0].entries.map((line) => ({ ...line, side: line.side === "debit" ? "credit" as const : "debit" as const }));
    expect(submitSupplierTransaction(0, 0, incorrect)).toEqual({ postedCount: 0, result: "treatment" });
    let postedCount = 0;
    const closings = [-15000, -10000, -7000];
    for (const [index, item] of supplierTransactions.entries()) {
      const next = submitSupplierTransaction(postedCount, index, item.entries);
      expect(next.result).toBe("correct");
      postedCount = next.postedCount;
      expect(submitSupplierTransaction(postedCount, index, item.entries)).toEqual({ postedCount, result: "order" });
      expect(supplierProjection(postedCount).rows.find(({ code }) => code === "2100")?.closing).toBe(closings[index]);
    }
    const { rows, totals } = supplierProjection(postedCount);
    expect(rows.find(({ code }) => code === "2100")).toEqual({ code: "2100", opening: 0, debit: 8000, credit: 15000, closing: -7000 });
    expect(rows.find(({ code }) => code === "1200")?.closing).toBe(12000);
    expect(rows.find(({ code }) => code === "1110")?.closing).toBe(15000);
    expect(totals).toMatchObject({ assets: 7000, liabilities: 7000, cash: -5000, profit: 0, equity: 0 });
    expect(rows.reduce((sum, row) => sum + row.closing, 0)).toBe(0);
  });

  it("classifies an advance without receipt as a supplier advance", () => {
    expect(gradeWorkbench(supplierVariation, "post", supplierVariation.entries)).toBe("correct");
    expect(supplierVariation.entries.map(({ code }) => code)).toEqual(["1131", "1110"]);
    expect(ledgerImpact([], supplierVariation.entries).totals).toMatchObject({ assets: 0, liabilities: 0, cash: -4000 });
  });

  it("resolves shared links, mode and stage with the original account IDs", () => {
    expect(getAccountView({ account: "accounts-payable", view: "simulation", focus: "4" })).toEqual({ code: "2100", focused: true, stage: 3, transaction: null, returnTo: null });
    expect(getAccountView({ account: "bank" })).toMatchObject({ code: "1110", focused: false, stage: 0 });
    expect(getAccountView({ document: "supplier-invoice", return: "first-day" })).toMatchObject({ code: "2100", returnTo: "first-day" });
    expect(getAccountView({ account: "0000", focus: "12" })).toMatchObject({ code: "2100", stage: 2 });
  });
});
